"use client"

import { useState } from "react"
import type { ChatStatus } from "ai"
import { AudioLinesIcon, CheckIcon, MicIcon } from "lucide-react"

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
  VoiceSelectorTrigger,
} from "@/components/ai-elements/voice-selector"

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
      globalDrop
      multiple
      maxFiles={5}
      onSubmit={(message) => {
        if (!message.text.trim() && !message.files.length) return
        onSubmit(message)
        setText("")
      }}
    >
      <PromptInputHeader>
        <PendingAttachments />
      </PromptInputHeader>
      <PromptInputBody>
        <PromptInputTextarea
          placeholder="Ask anything… (Enter to send, Shift+Enter for a new line)"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </PromptInputBody>
      <PromptInputFooter>
        <PromptInputTools className="min-w-0 flex-wrap">
          <PromptInputActionMenu>
            <PromptInputActionMenuTrigger aria-label="Add attachments" />
            <PromptInputActionMenuContent>
              <PromptInputActionAddAttachments />
              <PromptInputActionAddScreenshot />
            </PromptInputActionMenuContent>
          </PromptInputActionMenu>
          <SpeechInput
            aria-label="Dictate"
            size="icon-sm"
            variant="ghost"
            onTranscriptionChange={(t) => setText((prev) => (prev ? `${prev} ${t}` : t))}
          />
          <MicSelector>
            <MicSelectorTrigger size="sm" variant="ghost" aria-label="Choose microphone" className="hidden sm:inline-flex">
              <MicIcon className="size-4" />
            </MicSelectorTrigger>
            <MicSelectorContent>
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
          <VoiceSelector open={voiceOpen} onOpenChange={setVoiceOpen} value={voice} onValueChange={(v) => v && setVoice(v)}>
            <VoiceSelectorTrigger render={<PromptInputButton aria-label="Reply voice" className="hidden sm:inline-flex" />}>
              <AudioLinesIcon className="size-4" />
              <span>{VOICES.find((v) => v.id === voice)?.name}</span>
            </VoiceSelectorTrigger>
            <VoiceSelectorContent title="Reply voice">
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
          <ModelSelector open={modelOpen} onOpenChange={setModelOpen}>
            <ModelSelectorTrigger render={<PromptInputButton aria-label="Choose model" />}>
              <ModelSelectorLogo provider={selected.provider} />
              <ModelSelectorName>{selected.name}</ModelSelectorName>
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
        <PromptInputSubmit status={status} onStop={onStop} disabled={!busy && !text.trim()} aria-label={busy ? "Stop" : "Send"} />
      </PromptInputFooter>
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
