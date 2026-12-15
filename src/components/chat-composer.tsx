"use client"

import { useState } from "react"
import type { ChatStatus } from "ai"
import { ArrowUpIcon, AudioLinesIcon, CheckIcon, ChevronDownIcon } from "lucide-react"
import dynamic from "next/dynamic"

import {
  Attachment,
  AttachmentHoverCard,
  AttachmentHoverCardContent,
  AttachmentHoverCardTrigger,
  AttachmentInfo,
  AttachmentPreview,
  AttachmentRemove,
  Attachments,
} from "@/components/ai-elements/attachments"
import { MicSelector, MicSelectorContent, MicSelectorEmpty, MicSelectorInput, MicSelectorItem, MicSelectorLabel, MicSelectorList, MicSelectorTrigger } from "@/components/ai-elements/mic-selector"
import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorEmpty,
  ModelSelectorGroup,
  ModelSelectorInput,
  ModelSelectorItem,
  ModelSelectorList,
  ModelSelectorLogo,
  ModelSelectorName,
  ModelSelectorTrigger,
} from "@/components/ai-elements/model-selector"
import {
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionAddScreenshot,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputBody,
  PromptInputActionMenuItem,
  PromptInputButton,
  PromptInputFooter,
  PromptInputHeader,
  type PromptInputMessage,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  usePromptInputAttachments,
} from "@/components/ai-elements/prompt-input"
import { SpeechInput } from "@/components/ai-elements/speech-input"
import {
  VoiceSelector,
  VoiceSelectorAccent,
  VoiceSelectorBullet,
  VoiceSelectorContent,
  VoiceSelectorDescription,
  VoiceSelectorEmpty,
  VoiceSelectorGender,
  VoiceSelectorInput,
  VoiceSelectorItem,
  VoiceSelectorList,
  VoiceSelectorName,
} from "@/components/ai-elements/voice-selector"
import { DropdownMenuSeparator } from "@/components/ui/dropdown-menu"

const DynamicPersona = dynamic(
  () => import("@/components/ai-elements/persona").then((m) => m.Persona),
  { ssr: false }
)

// Matches the AI Elements PromptInput demo: soft filled surface, no border, 18px corners and a light
// focus halo. Scoped here with `!` so the app-wide 0.25rem radius and the shared InputGroup stay as they are.
const SURFACE =
  "[&>[data-slot=input-group]]:rounded-[1.125rem]! [&>[data-slot=input-group]]:border-transparent! [&>[data-slot=input-group]]:bg-input/50! dark:[&>[data-slot=input-group]]:bg-input/80! [&>[data-slot=input-group]]:ring-ring/20!"
// The vendored SpeechInput is a solid primary circle; the demo's footer buttons are quiet.
const GHOST = "rounded-full bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"

export const MODELS = [
  { id: "openai:gpt-5", name: "GPT-5", provider: "openai", maxTokens: 400_000 },
  { id: "openai:gpt-5-mini", name: "GPT-5 mini", provider: "openai", maxTokens: 400_000 },
  { id: "anthropic:claude-sonnet-4-5", name: "Claude Sonnet 4.5", provider: "anthropic", maxTokens: 200_000 },
  { id: "google:gemini-2.5-pro", name: "Gemini 2.5 Pro", provider: "google", maxTokens: 1_000_000 },
] as const

const VOICES = [
  { id: "aria", name: "Aria", description: "Warm and clear", accent: "american", gender: "female" },
  { id: "oliver", name: "Oliver", description: "Calm narrator", accent: "british", gender: "male" },
  { id: "kai", name: "Kai", description: "Bright and upbeat", accent: "australian", gender: "non-binary" },
] as const

export function Composer({
  status,
  model,
  onModelChange,
  onSubmit,
  onStop,
}: {
  status: ChatStatus
  model: string
  onModelChange: (id: string) => void
  onSubmit: (message: PromptInputMessage) => void
  onStop: () => void
}) {
  const [text, setText] = useState("")
  const [modelOpen, setModelOpen] = useState(false)
  const [voice, setVoice] = useState<string>("aria")
  const [voiceOpen, setVoiceOpen] = useState(false)
  const selected = MODELS.find((m) => m.id === model) ?? MODELS[0]
  const busy = status === "submitted" || status === "streaming"

  return (
    <PromptInput
      className={SURFACE}
      globalDrop
      multiple
      maxFiles={5}
      onSubmit={(message) => {
        if (!message.text.trim() && !message.files.length) return
        onSubmit(message)
        setText("")
      }}
    >
      <PromptInputHeader className="empty:hidden">
        <PendingAttachments />
      </PromptInputHeader>
      <PromptInputBody>
        <PromptInputTextarea
          placeholder="What would you like to know?"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </PromptInputBody>
      <PromptInputFooter>
        <PromptInputTools className="min-w-0 gap-1.5">
          <PromptInputActionMenu>
            <PromptInputActionMenuTrigger aria-label="Add attachments" variant="outline" className="rounded-full" />
            <PromptInputActionMenuContent className="w-auto min-w-56">
              <PromptInputActionAddAttachments />
              <PromptInputActionAddScreenshot />
              <DropdownMenuSeparator />
              <PromptInputActionMenuItem onClick={() => setVoiceOpen(true)}>
                <AudioLinesIcon className="mr-2 size-4" />
                Reply voice
                <span className="ml-auto pl-4 text-muted-foreground">{VOICES.find((v) => v.id === voice)?.name}</span>
              </PromptInputActionMenuItem>
            </PromptInputActionMenuContent>
          </PromptInputActionMenu>
          <div className="flex items-center">
            <SpeechInput
              aria-label="Dictate"
              size="icon-sm"
              variant="ghost"
              className={GHOST}
              onTranscriptionChange={(t) => setText((prev) => (prev ? `${prev} ${t}` : t))}
            />
            <MicSelector>
              <MicSelectorTrigger
                size="icon-xs"
                variant="ghost"
                aria-label="Choose microphone"
                className="hidden rounded-full text-muted-foreground sm:inline-flex"
              >
              </MicSelectorTrigger>
              <MicSelectorContent className="w-64!">
                <MicSelectorInput />
                <MicSelectorEmpty />
                <MicSelectorList>
                  {(devices) =>
                    devices.map((device) => (
                      <MicSelectorItem key={device.deviceId} value={device.deviceId}>
                        <MicSelectorLabel device={device} />
                      </MicSelectorItem>
                    ))
                  }
                </MicSelectorList>
              </MicSelectorContent>
            </MicSelector>
          </div>
          <ModelSelector open={modelOpen} onOpenChange={setModelOpen}>
            <ModelSelectorTrigger
              render={<PromptInputButton aria-label="Choose model" className="min-w-0 rounded-full text-muted-foreground" />}
            >
              <ModelSelectorLogo provider={selected.provider} />
              <ModelSelectorName className="truncate">{selected.name}</ModelSelectorName>
              <ChevronDownIcon className="size-3.5 opacity-60" />
            </ModelSelectorTrigger>
            <ModelSelectorContent title="Choose a model">
              <ModelSelectorInput placeholder="Search models…" />
              <ModelSelectorList>
                <ModelSelectorEmpty>No models found.</ModelSelectorEmpty>
                <ModelSelectorGroup heading="Models">
                  {MODELS.map((m) => (
                    <ModelSelectorItem
                      key={m.id}
                      value={m.id}
                      onSelect={() => {
                        onModelChange(m.id)
                        setModelOpen(false)
                      }}
                    >
                      <ModelSelectorLogo provider={m.provider} />
                      <ModelSelectorName>{m.name}</ModelSelectorName>
                      {m.id === model && <CheckIcon className="ml-auto size-4" />}
                    </ModelSelectorItem>
                  ))}
                </ModelSelectorGroup>
              </ModelSelectorList>
            </ModelSelectorContent>
          </ModelSelector>
        </PromptInputTools>
        <PromptInputSubmit
          status={status}
          onStop={onStop}
          disabled={!busy && !text.trim()}
          className="rounded-full disabled:bg-foreground/10 disabled:text-muted-foreground disabled:opacity-100"
        >
          {status === "ready" || status === "error" ? <ArrowUpIcon className="size-4" /> : undefined}
        </PromptInputSubmit>
      </PromptInputFooter>
      <VoiceSelector open={voiceOpen} onOpenChange={setVoiceOpen} value={voice} onValueChange={(v) => v && setVoice(v)}>
        <VoiceSelectorContent title="Reply voice">
          {voiceOpen && (
            <div className="flex items-center justify-center border-b py-3">
              <DynamicPersona state="speaking" variant="obsidian" className="size-16" />
            </div>
          )}
          <VoiceSelectorInput placeholder="Search voices…" />
          <VoiceSelectorList>
            <VoiceSelectorEmpty>No voices found.</VoiceSelectorEmpty>
            {VOICES.map((v) => (
              <VoiceSelectorItem
                key={v.id}
                value={v.id}
                onSelect={() => {
                  setVoice(v.id)
                  setVoiceOpen(false)
                }}
              >
                <VoiceSelectorName>{v.name}</VoiceSelectorName>
                <VoiceSelectorDescription>{v.description}</VoiceSelectorDescription>
                <VoiceSelectorBullet />
                <VoiceSelectorAccent value={v.accent} />
                <VoiceSelectorBullet />
                <VoiceSelectorGender value={v.gender} />
                {voice === v.id && <CheckIcon className="ml-auto size-4" />}
              </VoiceSelectorItem>
            ))}
          </VoiceSelectorList>
        </VoiceSelectorContent>
      </VoiceSelector>
    </PromptInput>
  )
}

function PendingAttachments() {
  const attachments = usePromptInputAttachments()
  if (!attachments.files.length) return null
  return (
    <Attachments variant="inline">
      {attachments.files.map((file) => (
        <AttachmentHoverCard key={file.id}>
          <AttachmentHoverCardTrigger
            render={
              <Attachment data={file} onRemove={() => attachments.remove(file.id)}>
                <AttachmentPreview />
                <AttachmentInfo />
                <AttachmentRemove />
              </Attachment>
            }
          />
          <AttachmentHoverCardContent>
            <Attachment data={file}>
              <AttachmentPreview className="size-40" />
              <AttachmentInfo showMediaType />
            </Attachment>
          </AttachmentHoverCardContent>
        </AttachmentHoverCard>
      ))}
    </Attachments>
  )
}
