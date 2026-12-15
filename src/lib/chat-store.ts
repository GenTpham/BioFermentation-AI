import { Chat } from "@ai-sdk/react"
import {
  DefaultChatTransport,
  lastAssistantMessageIsCompleteWithApprovalResponses,
  type ChatTransport,
} from "ai"

import type { ChatUIMessage } from "@/lib/chat-types"

export type ConversationChatStore = {
  get: (id: string) => Chat<ChatUIMessage>
  remove: (id: string) => void
  has: (id: string) => boolean
}

export function createConversationChatStore(
  createTransport: () => ChatTransport<ChatUIMessage> = () =>
    new DefaultChatTransport<ChatUIMessage>({ api: "/api/chat" })
): ConversationChatStore {
  const chats = new Map<string, Chat<ChatUIMessage>>()

  return {
    get(id: string) {
      let chat = chats.get(id)
      if (!chat) {
        chat = new Chat<ChatUIMessage>({
          id,
          transport: createTransport(),
          sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
        })
        chats.set(id, chat)
      }
      return chat
    },
    remove(id: string) {
      const chat = chats.get(id)
      if (chat) {
        void chat.stop()
        chats.delete(id)
      }
    },
    has(id: string) {
      return chats.has(id)
    },
  }
}
