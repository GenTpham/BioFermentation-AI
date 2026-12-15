import { createUIMessageStreamResponse, safeValidateUIMessages } from "ai"

import type { ChatUIMessage } from "@/lib/chat-types"
import { DEFAULT_MODEL, mockAgentStream } from "@/lib/mock-agent"

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null)
  const raw = body && typeof body === "object" && "messages" in body ? body.messages : null
  const validated = Array.isArray(raw) && raw.length > 0 ? await safeValidateUIMessages<ChatUIMessage>({ messages: raw }) : null

  if (!validated?.success) {
    return Response.json({ error: "messages must be a non-empty array of UI messages" }, { status: 400 })
  }

  const model =
    body && typeof body === "object" && "model" in body && typeof body.model === "string" ? body.model : DEFAULT_MODEL
  return createUIMessageStreamResponse({ stream: mockAgentStream(validated.data, { model }) })
}
