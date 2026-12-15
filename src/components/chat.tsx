"use client"

import { useState, type FormEvent, type KeyboardEvent } from "react"
import {
  ArrowUpIcon,
  BotIcon,
  CodeIcon,
  LightbulbIcon,
  MessageSquareIcon,
  PenLineIcon,
  PlaneIcon,
  SquarePenIcon,
  Trash2Icon,
} from "lucide-react"

import { ThemeToggle } from "@/components/theme-toggle"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { Message, MessageAvatar, MessageContent } from "@/components/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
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
import { Skeleton } from "@/components/ui/skeleton"

type ChatMessage = {
  id: string
  role: "user" | "assistant" | "error"
  text: string
}

type Conversation = {
  id: string
  title: string
  messages: ChatMessage[]
}

const bubbleVariant = {
  user: "default",
  assistant: "secondary",
  error: "destructive",
} as const

const suggestions = [
  { icon: LightbulbIcon, text: "Explain quantum computing in simple terms" },
  { icon: CodeIcon, text: "Write a TypeScript function to debounce calls" },
  { icon: PenLineIcon, text: "Draft a polite follow-up email to a client" },
  { icon: PlaneIcon, text: "Plan a 3-day trip to Da Nang" },
]

// shortcut: conversations live in memory only and vanish on reload; persist them once there is a backend store.
export function Chat() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [input, setInput] = useState("")
  const [pendingId, setPendingId] = useState<string | null>(null)

  const active = conversations.find((c) => c.id === activeId)
  const messages = active?.messages ?? []
  const pending = pendingId !== null

  function append(conversationId: string, role: ChatMessage["role"], text: string) {
    setConversations((list) =>
      list.map((c) =>
        c.id === conversationId
          ? { ...c, messages: [...c.messages, { id: crypto.randomUUID(), role, text }] }
          : c
      )
    )
  }

  async function send(raw: string) {
    const text = raw.trim()
    if (!text || pending) return

    // The reply goes to the conversation it was asked in, even if the user switches away.
    let conversationId = activeId
    if (!conversationId) {
      const id = crypto.randomUUID()
      conversationId = id
      setConversations((list) => [{ id, title: text.slice(0, 60), messages: [] }, ...list])
      setActiveId(id)
    }

    setInput("")
    setPendingId(conversationId)
    append(conversationId, "user", text)
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Request failed")
      append(conversationId, "assistant", data.reply)
    } catch (error) {
      append(conversationId, "error", error instanceof Error ? error.message : "Request failed")
    } finally {
      setPendingId(null)
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    void send(input)
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // isComposing: don't send mid-IME composition (e.g. Vietnamese Telex).
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      void send(input)
    }
  }

  function remove(id: string) {
    setConversations((list) => list.filter((c) => c.id !== id))
    if (id === activeId) setActiveId(null)
  }

  return (
    <SidebarProvider>
      <ChatSidebar
        conversations={conversations}
        activeId={activeId}
        onSelect={setActiveId}
        onNew={() => setActiveId(null)}
        onRemove={remove}
      />
      <SidebarInset className="h-dvh">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
          <SidebarTrigger />
          <Separator orientation="vertical" className="mr-1 data-vertical:h-4 data-vertical:self-center" />
          <h1 className="truncate font-heading text-sm font-medium">
            {active?.title ?? "New chat"}
          </h1>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col">
          {messages.length === 0 ? (
            <Welcome onPick={(text) => void send(text)} disabled={pending} />
          ) : (
            <MessageScrollerProvider autoScroll key={activeId}>
              <MessageScroller className="flex-1">
                <MessageScrollerViewport>
                  <MessageScrollerContent className="mx-auto w-full max-w-3xl gap-6 px-4 py-6">
                    {messages.map((message) => (
                      <MessageScrollerItem
                        key={message.id}
                        messageId={message.id}
                        scrollAnchor={message.role === "user"}
                      >
                        <ChatRow role={message.role}>
                          <Bubble
                            variant={bubbleVariant[message.role]}
                            align={message.role === "user" ? "end" : "start"}
                          >
                            <BubbleContent className="whitespace-pre-wrap">
                              {message.text}
                            </BubbleContent>
                          </Bubble>
                        </ChatRow>
                      </MessageScrollerItem>
                    ))}
                    {pendingId === activeId && (
                      <MessageScrollerItem messageId="pending">
                        <ChatRow role="assistant">
                          <div
                            role="status"
                            aria-label="Assistant is typing"
                            className="flex w-full max-w-sm flex-col gap-2 pt-1"
                          >
                            <Skeleton className="h-4 w-3/4 bg-secondary" />
                            <Skeleton className="h-4 w-1/2 bg-secondary" />
                          </div>
                        </ChatRow>
                      </MessageScrollerItem>
                    )}
                  </MessageScrollerContent>
                </MessageScrollerViewport>
                <MessageScrollerButton />
              </MessageScroller>
            </MessageScrollerProvider>
          )}

          <form onSubmit={onSubmit} className="mx-auto w-full max-w-3xl px-4 pb-4">
            <InputGroup className="bg-card">
              <InputGroupTextarea
                aria-label="Message"
                placeholder="Ask anything…"
                className="max-h-48"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={onKeyDown}
              />
              <InputGroupAddon align="block-end">
                <InputGroupText className="hidden text-xs sm:inline">
                  Enter to send · Shift+Enter for a new line
                </InputGroupText>
                <InputGroupButton
                  type="submit"
                  variant="default"
                  size="icon-sm"
                  className="ml-auto"
                  disabled={pending || !input.trim()}
                  aria-label="Send"
                >
                  <ArrowUpIcon />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </form>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

function ChatRow({ role, children }: { role: ChatMessage["role"]; children: React.ReactNode }) {
  const isUser = role === "user"
  return (
    <Message align={isUser ? "end" : "start"}>
      <MessageAvatar>
        <Avatar>
          <AvatarFallback className={isUser ? "text-xs" : "bg-primary text-primary-foreground"}>
            {isUser ? "You" : <BotIcon className="size-4" />}
          </AvatarFallback>
        </Avatar>
      </MessageAvatar>
      <MessageContent>{children}</MessageContent>
    </Message>
  )
}

function Welcome({ onPick, disabled }: { onPick: (text: string) => void; disabled: boolean }) {
  return (
    <Empty className="flex-1">
      <EmptyHeader>
        <EmptyMedia variant="icon" className="size-12 bg-primary text-primary-foreground">
          <BotIcon className="size-6" />
        </EmptyMedia>
        <EmptyTitle className="font-heading text-2xl">How can I help today?</EmptyTitle>
        <EmptyDescription>Ask a question, or start from one of these.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="grid max-w-xl gap-2 sm:grid-cols-2">
        {suggestions.map(({ icon: Icon, text }) => (
          <Button
            key={text}
            variant="outline"
            className="h-auto justify-start py-3 text-left whitespace-normal"
            disabled={disabled}
            onClick={() => onPick(text)}
          >
            <Icon data-icon="inline-start" className="text-primary" />
            {text}
          </Button>
        ))}
      </EmptyContent>
    </Empty>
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
  activeId: string | null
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
                    <SidebarMenuAction
                      showOnHover
                      aria-label={`Delete "${c.title}"`}
                      onClick={() => onRemove(c.id)}
                    >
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
