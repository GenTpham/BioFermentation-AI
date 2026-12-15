"use client"

import type { ToolUIPart } from "ai"
import dynamic from "next/dynamic"

import { Attachment, AttachmentPreview, Attachments } from "@/components/ai-elements/attachments"
import { MessageResponse } from "@/components/ai-elements/message"
import { Skeleton } from "@/components/ui/skeleton"
import type { ChatUIMessage } from "@/lib/chat-types"

const PartFallback = () => <Skeleton className="h-24 w-full rounded-lg" />

const WorkflowView = dynamic(
  () => import("@/components/workflow-view").then((m) => m.WorkflowView),
  { ssr: false, loading: PartFallback }
)
const ArtifactPart = dynamic(
  () => import("@/components/chat-parts/artifact-part").then((m) => m.ArtifactPart),
  { ssr: false, loading: PartFallback }
)
const AudioPart = dynamic(
  () => import("@/components/chat-parts/audio-part").then((m) => m.AudioPart),
  { ssr: false, loading: PartFallback }
)
const ToolPart = dynamic(
  () => import("@/components/chat-parts/tool-part").then((m) => m.ToolPart),
  { ssr: false, loading: PartFallback }
)
const ReasoningPart = dynamic(
  () => import("@/components/chat-parts/data-parts").then((m) => m.ReasoningPart),
  { ssr: false }
)
const SourcesPart = dynamic(
  () => import("@/components/chat-parts/data-parts").then((m) => m.SourcesPart),
  { ssr: false }
)
const TasksPart = dynamic(
  () => import("@/components/chat-parts/data-parts").then((m) => m.TasksPart),
  { ssr: false }
)
const CitationPart = dynamic(
  () => import("@/components/chat-parts/data-parts").then((m) => m.CitationPart),
  { ssr: false }
)
const PlanPart = dynamic(
  () => import("@/components/chat-parts/data-parts").then((m) => m.PlanPart),
  { ssr: false, loading: PartFallback }
)
const QueuePart = dynamic(
  () => import("@/components/chat-parts/data-parts").then((m) => m.QueuePart),
  { ssr: false }
)
const QuestionPart = dynamic(
  () => import("@/components/chat-parts/data-parts").then((m) => m.QuestionPart),
  { ssr: false, loading: PartFallback }
)
const AgentPart = dynamic(
  () => import("@/components/chat-parts/data-parts").then((m) => m.AgentPart),
  { ssr: false, loading: PartFallback }
)

type Part = ChatUIMessage["parts"][number]

export type PartActions = {
  send: (text: string) => void
  respondToApproval: (approvalId: string, approved: boolean) => void
}

/** Renders one message part with the AI Element made for it. */
export function MessagePart({ part, streaming, actions }: { part: Part; streaming: boolean; actions: PartActions }) {
  switch (part.type) {
    case "text":
      return <MessageResponse>{part.text}</MessageResponse>
    case "reasoning":
      return <ReasoningPart text={part.text} isStreaming={streaming && part.state === "streaming"} />
    case "file":
      return (
        <Attachments variant="grid">
          <Attachment data={{ ...part, id: part.url }}>
            <AttachmentPreview />
          </Attachment>
        </Attachments>
      )
    case "data-citation":
      return <CitationPart data={part.data} />
    case "data-plan":
      return <PlanPart data={part.data} onStart={() => actions.send(`Start: ${part.data.steps[0]}`)} />
    case "data-tasks":
      return <TasksPart data={part.data} />
    case "data-queue":
      return <QueuePart data={part.data} />
    case "data-question":
      return <QuestionPart data={part.data} onAnswer={actions.send} />
    case "data-agent":
      return <AgentPart data={part.data} />
    case "data-artifact":
      return <ArtifactPart data={part.data} />
    case "data-workflow":
      return <WorkflowView data={part.data} />
    case "data-audio":
      return <AudioPart data={part.data} />
    default:
      if (part.type.startsWith("tool-")) return <ToolPart part={part as ToolUIPart} actions={actions} />
      return null
  }
}

/** Source URL parts are grouped into one collapsible list at the top of the message. */
export function MessageSources({ parts }: { parts: Part[] }) {
  const sources = parts.filter((p) => p.type === "source-url")
  if (!sources.length) return null
  return <SourcesPart sources={sources} />
}
