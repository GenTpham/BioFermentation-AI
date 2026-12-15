import type { ChatTransport, UIMessageChunk } from "ai"
import { describe, expect, it } from "vitest"

import type { ChatUIMessage } from "./chat-types"
import { createConversationChatStore } from "./chat-store"

function createControlledTransport() {
  let controller!: ReadableStreamDefaultController<UIMessageChunk>
  let aborted = false

  const transport: ChatTransport<ChatUIMessage> = {
    async sendMessages({ abortSignal }) {
      abortSignal?.addEventListener("abort", () => {
        aborted = true
        try {
          controller.close()
        } catch {
          // already closed
        }
      })
      return new ReadableStream<UIMessageChunk>({
        start(c) {
          controller = c
        },
      })
    },
    async reconnectToStream() {
      return null
    },
  }

  return {
    transport,
    enqueue: (chunk: UIMessageChunk) => controller.enqueue(chunk),
    close: () => controller.close(),
    isAborted: () => aborted,
  }
}

describe("createConversationChatStore (C2)", () => {
  it("reuses the same Chat instance per conversation and keeps streaming across switches", async () => {
    const controlled = createControlledTransport()
    const store = createConversationChatStore(() => controlled.transport)

    const chatA = store.get("conv-a")
    const sendPromise = chatA.sendMessage({ text: "Hello" })

    // Wait a tick for sendMessages to start the stream
    await Promise.resolve()
    controlled.enqueue({ type: "start" })
    controlled.enqueue({ type: "text-start", id: "t1" })
    controlled.enqueue({ type: "text-delta", id: "t1", delta: "Part 1 " })

    // Switch to another conversation while conv-a is still streaming
    const chatB = store.get("conv-b")
    expect(chatB).not.toBe(chatA)
    expect(controlled.isAborted()).toBe(false)

    // Stream finishes in the background
    controlled.enqueue({ type: "text-delta", id: "t1", delta: "Part 2" })
    controlled.enqueue({ type: "text-end", id: "t1" })
    controlled.enqueue({ type: "finish" })
    controlled.close()
    await sendPromise

    // Switch back to conv-a: same instance with complete reply
    const chatAAgain = store.get("conv-a")
    expect(chatAAgain).toBe(chatA)
    expect(chatAAgain.status).toBe("ready")
    const assistant = chatAAgain.messages.find((m) => m.role === "assistant")
    const text = assistant?.parts.map((p) => (p.type === "text" ? p.text : "")).join("")
    expect(text).toBe("Part 1 Part 2")
  })

  it("stops and removes a Chat instance when the conversation is deleted", async () => {
    const controlled = createControlledTransport()
    const store = createConversationChatStore(() => controlled.transport)

    const chat = store.get("conv-del")
    const sendPromise = chat.sendMessage({ text: "Cancel me" })
    await Promise.resolve()

    expect(store.has("conv-del")).toBe(true)
    store.remove("conv-del")
    await sendPromise

    expect(controlled.isAborted()).toBe(true)
    expect(store.has("conv-del")).toBe(false)
    expect(store.get("conv-del")).not.toBe(chat)
  })
})
