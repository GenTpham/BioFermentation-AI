"use client"

import { Fragment, useState } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport, lastAssistantMessageIsCompleteWithApprovalResponses } from "ai"
import {
  AlertCircleIcon,
  BotIcon,
  CodeIcon,
  CopyIcon,
  LightbulbIcon,
  ListChecksIcon,
  MessageSquareIcon,
  MicIcon,
  RefreshCwIcon,
  SquarePenIcon,
  Trash2Icon,
  WorkflowIcon,
  WrenchIcon,
} from "lucide-react"

import { Checkpoint, CheckpointIcon, CheckpointTrigger } from "@/components/ai-elements/checkpoint"
import {
  Context,
  ContextCacheUsage,
  ContextContent,
  ContextContentBody,
  ContextContentFooter,
  ContextContentHeader,
  ContextInputUsage,
  ContextOutputUsage,
  ContextReasoningUsage,
  ContextTrigger,
} from "@/components/ai-elements/context"
import {
  Conversation,
  ConversationContent,
  ConversationDownload,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation"
import {
  Message,
  MessageAction,
  MessageActions,
  MessageBranch,
  MessageBranchContent,
  MessageBranchNext,
  MessageBranchPage,
  MessageBranchPrevious,
  MessageBranchSelector,
  MessageContent,
  MessageToolbar,
} from "@/components/ai-elements/message"
import { OpenIn, OpenInChatGPT, OpenInClaude, OpenInContent, OpenInCursor, OpenInScira, OpenInT3, OpenInTrigger, OpenInv0 } from "@/components/ai-elements/open-in-chat"
import { Persona } from "@/components/ai-elements/persona"
import { Shimmer } from "@/components/ai-elements/shimmer"
import { ThinkingSpinner } from "@/components/thinking-spinner"
import { Suggestion, Suggestions } from "@/components/ai-elements/suggestion"
import { MessagePart, MessageSources, type PartActions } from "@/components/chat-parts"
import { Composer, MODELS } from "@/components/chat-composer"
import { ThemeToggle } from "@/components/theme-toggle"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import type { ChatUIMessage } from "@/lib/chat-types"
import { cn } from "@/lib/utils"

type Conversation = { id: string; title: string; messages: ChatUIMessage[] }

const SUGGESTIONS = [
  { icon: LightbulbIcon, text: "Explain quantum computing" },
  { icon: CodeIcon, text: "Build a pricing card component" },
  { icon: WrenchIcon, text: "Why are my tests failing?" },
  { icon: ListChecksIcon, text: "Plan the beta launch" },
  { icon: WorkflowIcon, text: "Design a support workflow" },
  { icon: MicIcon, text: "Give me a voice summary" },
]

// shortcut: conversations live in memory only and vanish on reload; persist them once there is a backend store.
export function Chat() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  // A fixed first id: crypto.randomUUID() is not allowed while the page prerenders.
  const [activeId, setActiveId] = useState("first")
  const active = conversations.find((c) => c.id === activeId)

  function save(id: string, title: string, messages: ChatUIMessage[]) {
    setConversations((list) =>
      list.some((c) => c.id === id)
        ? list.map((c) => (c.id === id ? { ...c, messages } : c))
        : [{ id, title, messages }, ...list]
    )
  }

  function remove(id: string) {
    setConversations((list) => list.filter((c) => c.id !== id))
    if (id === activeId) setActiveId(crypto.randomUUID())
  }

  return (
    <SidebarProvider>
      <ChatSidebar
        conversations={conversations}
        activeId={activeId}
        onSelect={setActiveId}
        onNew={() => setActiveId(crypto.randomUUID())}
        onRemove={remove}
      />
      <SidebarInset className="h-dvh min-w-0">
        <ChatPanel
          key={activeId}
          id={activeId}
          title={active?.title}
          initialMessages={active?.messages ?? []}
          onSave={(title, messages) => save(activeId, title, messages)}
        />
      </SidebarInset>
    </SidebarProvider>
  )
}

function ChatPanel({
  id,
  title,
  initialMessages,
  onSave,
}: {
  id: string
  title?: string
  initialMessages: ChatUIMessage[]
  onSave: (title: string, messages: ChatUIMessage[]) => void
}) {
  const [model, setModel] = useState<string>(MODELS[0].id)
  // Earlier versions of a regenerated answer, keyed by message index, shown with MessageBranch.
  const [branches, setBranches] = useState<Record<number, ChatUIMessage[]>>({})
  const [chatTitle, setChatTitle] = useState(title)

  const { messages, sendMessage, status, error, stop, regenerate, setMessages, addToolApprovalResponse } = useChat<ChatUIMessage>({
    id,
    messages: initialMessages,
    transport: new DefaultChatTransport({ api: "/api/chat" }),
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
    onFinish: ({ messages }) => onSave(chatTitle ?? "New chat", messages),
  })

  const busy = status === "submitted" || status === "streaming"
  const lastAssistant = messages.findLast((m) => m.role === "assistant")
  const selectedModel = MODELS.find((m) => m.id === model) ?? MODELS[0]

  function send(text: string, files?: Parameters<typeof sendMessage>[0] extends infer M ? (M extends { files?: infer F } ? F : never) : never) {
    if (busy) return
    if (!chatTitle) {
      const next = text.slice(0, 60) || "Attachment"
      setChatTitle(next)
      onSave(next, messages)
    }
    void sendMessage({ text, files }, { body: { model } })
  }

  const actions: PartActions = {
    send: (text) => send(text),
    respondToApproval: (approvalId, approved) => void addToolApprovalResponse({ id: approvalId, approved }),
  }

  function regenerateAt(index: number) {
    setBranches((b) => ({ ...b, [index]: [...(b[index] ?? []), messages[index]] }))
    void regenerate({ messageId: messages[index].id, body: { model } })
  }

  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
        <SidebarTrigger />
        <Separator orientation="vertical" className="mr-1 data-vertical:h-4 data-vertical:self-center" />
        <h1 className="truncate font-heading text-sm font-medium">{chatTitle ?? "New chat"}</h1>
        <div className="ml-auto flex items-center gap-1">
          {lastAssistant?.metadata?.usage && (
            <Context
              maxTokens={selectedModel.maxTokens}
              modelId={(lastAssistant.metadata.model ?? model) as never}
              usage={lastAssistant.metadata.usage}
              usedTokens={lastAssistant.metadata.usage.totalTokens ?? 0}
            >
              <ContextTrigger size="sm" />
              <ContextContent>
                <ContextContentHeader />
                <ContextContentBody>
                  <ContextInputUsage />
                  <ContextOutputUsage />
                  <ContextReasoningUsage />
                  <ContextCacheUsage />
                </ContextContentBody>
                <ContextContentFooter />
              </ContextContent>
            </Context>
          )}
          {messages.length > 0 && (
            <ConversationDownload messages={messages} variant="ghost" size="icon" className="static" aria-label="Download conversation" />
          )}
          <ThemeToggle />
        </div>
      </header>

      <Conversation className="min-h-0 flex-1">
        <ConversationContent className="mx-auto w-full max-w-3xl gap-6 px-4 py-6">
          {messages.length === 0 ? (
            <ConversationEmptyState className="min-h-[60dvh]">
              <Persona state={busy ? "thinking" : "idle"} variant="obsidian" className="size-28" />
              <div className="flex flex-col gap-1">
                <h2 className="font-heading text-2xl font-semibold">How can I help today?</h2>
                <p className="text-sm text-muted-foreground">Ask anything, attach files, or try one of these.</p>
              </div>
              <Suggestions className="w-full flex-wrap justify-center">
                {SUGGESTIONS.map(({ icon: Icon, text }) => (
                  <Suggestion key={text} suggestion={text} onClick={(s) => send(s)} disabled={busy}>
                    <Icon data-icon="inline-start" className="text-primary" />
                    {text}
                  </Suggestion>
                ))}
              </Suggestions>
            </ConversationEmptyState>
          ) : (
            messages.map((message, index) => {
              const isLast = index === messages.length - 1
              const streaming = isLast && status === "streaming"
              const versions = [...(branches[index] ?? []), message]
              const hasTools = message.parts.some((p) => p.type.startsWith("tool-"))
              const row = (m: ChatUIMessage) => (
                <MessageRow
                  key={m.id}
                  message={m}
                  streaming={streaming && m === message}
                  actions={actions}
                  onCopy={() => void navigator.clipboard.writeText(textOf(m))}
                  onRegenerate={isLast && !busy ? () => regenerateAt(index) : undefined}
                  query={textOf(messages[index - 1] ?? m)}
                />
              )
              return (
                <Fragment key={message.id}>
                  {versions.length > 1 ? (
                    <MessageBranch defaultBranch={versions.length - 1}>
                      <MessageBranchContent>{versions.map(row)}</MessageBranchContent>
                      <MessageBranchSelector>
                        <MessageBranchPrevious />
                        <MessageBranchPage />
                        <MessageBranchNext />
                      </MessageBranchSelector>
                    </MessageBranch>
                  ) : (
                    row(message)
                  )}
                  {message.role === "assistant" && hasTools && !isLast && !busy && (
                    <Checkpoint>
                      <CheckpointIcon />
                      <CheckpointTrigger tooltip="Drop every message after this point" onClick={() => setMessages(messages.slice(0, index + 1))}>
                        Restore checkpoint
                      </CheckpointTrigger>
                    </Checkpoint>
                  )}
                </Fragment>
              )
            })
          )}
          {busy && (
            <Row role="assistant">
              <Message from="assistant">
                <MessageContent className="flex-row items-center gap-2">
                  <ThinkingSpinner />
                  <Shimmer>Thinking…</Shimmer>
                </MessageContent>
              </Message>
            </Row>
          )}
          {error && !busy && (
            <ChatErrorAlert error={error} onRetry={() => void regenerate({ body: { model } })} />
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      <div className="mx-auto w-full max-w-3xl shrink-0 px-4 pb-4">
        <Composer
          status={status}
          model={model}
          onModelChange={setModel}
          onStop={() => void stop()}
          onSubmit={(m) => send(m.text, m.files)}
        />
      </div>
    </>
  )
}

export function formatChatError(error: Error): string {
  const raw = error.message?.trim()
  if (!raw) return "Unable to get a response. Please try again."
  if (raw.startsWith("{")) {
    try {
      const parsed = JSON.parse(raw) as { error?: unknown; message?: unknown }
      if (typeof parsed.error === "string" && parsed.error.trim()) return parsed.error.trim()
      if (typeof parsed.message === "string" && parsed.message.trim()) return parsed.message.trim()
    } catch {
      // fall through to raw message
    }
  }
  return raw
}

export function ChatErrorAlert({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <Alert variant="destructive" className="pr-24">
      <AlertCircleIcon />
      <AlertTitle>Something went wrong</AlertTitle>
      <AlertDescription>{formatChatError(error)}</AlertDescription>
      <AlertAction>
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          <RefreshCwIcon className="size-3.5" />
          Retry
        </Button>
      </AlertAction>
    </Alert>
  )
}

function textOf(message: ChatUIMessage) {
  return message.parts.map((p) => (p.type === "text" ? p.text : "")).join("")
}

function Row({ role, children }: { role: ChatUIMessage["role"]; children: React.ReactNode }) {
  const isUser = role === "user"
  return (
    <div className={cn("flex items-start gap-3", isUser && "flex-row-reverse")}>
      {isUser && (
        <Avatar className="mt-0.5">
          <AvatarFallback className="text-xs">You</AvatarFallback>
        </Avatar>
      )}
      {children}
    </div>
  )
}

function MessageRow({
  message,
  streaming,
  actions,
  onCopy,
  onRegenerate,
  query,
}: {
  message: ChatUIMessage
  streaming: boolean
  actions: PartActions
  onCopy: () => void
  onRegenerate?: () => void
  query: string
}) {
  const parts = message.parts.filter((p) => p.type !== "source-url" && p.type !== "step-start")
  return (
    <Row role={message.role}>
      <Message from={message.role} className="min-w-0">
        <MessageContent className={cn(message.role === "assistant" && "w-full gap-4")}>
          <MessageSources parts={message.parts} />
          {parts.map((part, i) => (
            <MessagePart key={i} part={part} streaming={streaming} actions={actions} />
          ))}
        </MessageContent>
        {message.role === "assistant" && !streaming && (
          <MessageToolbar>
            <MessageActions>
              <MessageAction tooltip="Copy" label="Copy" onClick={onCopy}>
                <CopyIcon className="size-4" />
              </MessageAction>
              {onRegenerate && (
                <MessageAction tooltip="Regenerate" label="Regenerate" onClick={onRegenerate}>
                  <RefreshCwIcon className="size-4" />
                </MessageAction>
              )}
              <OpenIn query={query}>
                <OpenInTrigger />
                <OpenInContent>
                  <OpenInChatGPT />
                  <OpenInClaude />
                  <OpenInCursor />
                  <OpenInT3 />
                  <OpenInScira />
                  <OpenInv0 />
                </OpenInContent>
              </OpenIn>
            </MessageActions>
          </MessageToolbar>
        )}
      </Message>
    </Row>
  )
}

function ChatSidebar({
  conversations,
  activeId,
  onSelect,
  onNew,
  onRemove,
}: {
  conversations: Conversation[]
  activeId: string
  onSelect: (id: string) => void
  onNew: () => void
  onRemove: (id: string) => void
}) {
  const { setOpenMobile } = useSidebar()

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-1.5">
          <div className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <BotIcon className="size-4" />
          </div>
          <span className="font-heading font-semibold">Chatbot</span>
        </div>
        <Button
          variant="outline"
          className="justify-start"
          onClick={() => {
            onNew()
            setOpenMobile(false)
          }}
        >
          <SquarePenIcon data-icon="inline-start" />
          New chat
        </Button>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Conversations</SidebarGroupLabel>
          <SidebarGroupContent>
            {conversations.length === 0 ? (
              <p className="px-2 py-1.5 text-xs text-muted-foreground">No conversations yet.</p>
            ) : (
              <SidebarMenu>
                {conversations.map((c) => (
                  <SidebarMenuItem key={c.id}>
                    <SidebarMenuButton
                      isActive={c.id === activeId}
                      onClick={() => {
                        onSelect(c.id)
                        setOpenMobile(false)
                      }}
                    >
                      <MessageSquareIcon />
                      <span>{c.title}</span>
                    </SidebarMenuButton>
                    <SidebarMenuAction showOnHover aria-label={`Delete "${c.title}"`} onClick={() => onRemove(c.id)}>
                      <Trash2Icon />
                    </SidebarMenuAction>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            )}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
