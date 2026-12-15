import { describe, expect, it, vi } from "vitest"

import type { ChatUIMessage } from "@/lib/chat-types"
import { mockAgentStream, NO_DELAYS, pickScenario } from "@/lib/mock-agent"

// The route uses the demo pacing; run it without delays here.
vi.mock("@/lib/mock-agent", async (importOriginal) => {
  const mod = await importOriginal<typeof import("@/lib/mock-agent")>()
  return {
    ...mod,
    mockAgentStream: (m: ChatUIMessage[], o: Parameters<typeof mod.mockAgentStream>[1] = {}) =>
      mod.mockAgentStream(m, { ...o, delays: mod.NO_DELAYS }),
  }
})

import { POST } from "./route"

function chat(body: unknown) {
  return POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
    })
  )
}

const user = (text: string): ChatUIMessage => ({ id: "u1", role: "user", parts: [{ type: "text", text }] })

async function chunks(messages: ChatUIMessage[]) {
  const out: { type: string; [key: string]: unknown }[] = []
  const reader = mockAgentStream(messages, { delays: NO_DELAYS }).getReader()
  for (let r = await reader.read(); !r.done; r = await reader.read()) out.push(r.value)
  return out
}

describe("POST /api/chat", () => {
  it("streams a UI message reply", async () => {
    const res = await chat({ messages: [user("hello")] })
    expect(res.status).toBe(200)
    expect(res.headers.get("content-type")).toContain("text/event-stream")
    const body = await res.text()
    expect(body).toContain('"type":"text-delta"')
    expect(body).toContain('"type":"finish"')
  })

  it.each([{ message: "hi" }, { messages: [] }, { messages: [{ role: "user" }] }, {}, "not json"])(
    "rejects invalid input %j with 400",
    async (body) => {
      const res = await chat(body)
      expect(res.status).toBe(400)
    }
  )
})

describe("mock agent", () => {
  it.each([
    ["Explain quantum computing", "research"],
    ["Build a pricing card component", "build"],
    ["Why are my tests failing?", "debug"],
    ["Plan the beta launch", "plan"],
    ["Design a support workflow", "workflow"],
    ["Give me a voice summary", "voice"],
  ])("routes %j to %s", (prompt, scenario) => {
    expect(pickScenario(prompt)).toBe(scenario)
  })

  it("research streams reasoning, a tool call, sources, text and data parts", async () => {
    const types = new Set((await chunks([user("What is a qubit?")])).map((c) => c.type))
    for (const t of ["start", "reasoning-delta", "tool-output-available", "source-url", "text-delta", "data-citation", "finish"]) {
      expect(types).toContain(t)
    }
  })

  it("plan asks for approval, then deploys once approved", async () => {
    const first = await chunks([user("Plan the launch")])
    const request = first.find((c) => c.type === "tool-approval-request")
    expect(request).toBeDefined()

    const assistant: ChatUIMessage = {
      id: "a1",
      role: "assistant",
      parts: [
        {
          type: "tool-deployPreview",
          toolCallId: request!.toolCallId as string,
          state: "approval-responded",
          input: { branch: "release/beta" },
          approval: { id: request!.approvalId as string, approved: true },
        },
      ],
    }
    const second = await chunks([user("Plan the launch"), assistant])
    expect(second).toContainEqual(
      expect.objectContaining({ type: "tool-output-available", toolCallId: request!.toolCallId })
    )
    // Same message id, so the client appends to the existing answer.
    expect(second[0]).toMatchObject({ type: "start", messageId: "a1" })
  })
})
