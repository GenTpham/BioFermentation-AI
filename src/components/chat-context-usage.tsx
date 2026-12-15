"use client"

import type { LanguageModelUsage } from "ai"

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

export function ChatContextUsage({
  maxTokens,
  modelId,
  usage,
}: {
  maxTokens: number
  modelId: string
  usage: LanguageModelUsage
}) {
  return (
    <Context
      maxTokens={maxTokens}
      modelId={modelId as never}
      usage={usage}
      usedTokens={usage.totalTokens ?? 0}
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
  )
}
