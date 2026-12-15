"use client"

import { useState } from "react"
import { ListTodoIcon } from "lucide-react"

import {
  Agent,
  AgentContent,
  AgentHeader,
  AgentInstructions,
  AgentOutput,
  AgentTool,
  AgentTools,
} from "@/components/ai-elements/agent"
import {
  InlineCitation,
  InlineCitationCard,
  InlineCitationCardBody,
  InlineCitationCardTrigger,
  InlineCitationCarousel,
  InlineCitationCarouselContent,
  InlineCitationCarouselHeader,
  InlineCitationCarouselIndex,
  InlineCitationCarouselItem,
  InlineCitationCarouselNext,
  InlineCitationCarouselPrev,
  InlineCitationQuote,
  InlineCitationSource,
  InlineCitationText,
} from "@/components/ai-elements/inline-citation"
import {
  Plan,
  PlanAction,
  PlanContent,
  PlanDescription,
  PlanFooter,
  PlanHeader,
  PlanTitle,
  PlanTrigger,
} from "@/components/ai-elements/plan"
import {
  Question,
  QuestionActions,
  QuestionDescription,
  QuestionInput,
  QuestionOption,
  QuestionOptions,
  QuestionPrompt,
  QuestionSubmit,
} from "@/components/ai-elements/question"
import {
  Queue,
  QueueItem,
  QueueItemContent,
  QueueItemDescription,
  QueueItemIndicator,
  QueueList,
  QueueSection,
  QueueSectionContent,
  QueueSectionLabel,
  QueueSectionTrigger,
} from "@/components/ai-elements/queue"
import { Reasoning, ReasoningContent, ReasoningTrigger } from "@/components/ai-elements/reasoning"
import { Source, Sources, SourcesContent, SourcesTrigger } from "@/components/ai-elements/sources"
import { Task, TaskContent, TaskItem, TaskItemFile, TaskTrigger } from "@/components/ai-elements/task"
import { Button } from "@/components/ui/button"
import type { ChatDataParts, ChatUIMessage } from "@/lib/chat-types"

export function ReasoningPart({ text, isStreaming }: { text: string; isStreaming: boolean }) {
  return (
    <Reasoning isStreaming={isStreaming}>
      <ReasoningTrigger />
      <ReasoningContent>{text}</ReasoningContent>
    </Reasoning>
  )
}

export function SourcesPart({
  sources,
}: {
  sources: Extract<ChatUIMessage["parts"][number], { type: "source-url" }>[]
}) {
  return (
    <Sources>
      <SourcesTrigger count={sources.length} />
      <SourcesContent>
        {sources.map((s) => (
          <Source href={s.url} key={s.sourceId} title={s.title ?? s.url} />
        ))}
      </SourcesContent>
    </Sources>
  )
}

export function TasksPart({ data }: { data: ChatDataParts["tasks"] }) {
  return (
    <Task>
      <TaskTrigger title={data.title} />
      <TaskContent>
        {data.items.map((item) => (
          <TaskItem key={item.text}>
            {item.text} {item.file && <TaskItemFile>{item.file}</TaskItemFile>}
          </TaskItem>
        ))}
      </TaskContent>
    </Task>
  )
}

export function CitationPart({ data }: { data: ChatDataParts["citation"] }) {
  return (
    <p className="text-sm leading-relaxed">
      <InlineCitation>
        <InlineCitationText>{data.lead}</InlineCitationText>
        <InlineCitationCard>
          <InlineCitationCardTrigger sources={data.sources.map((s) => s.url)} />
          <InlineCitationCardBody>
            <InlineCitationCarousel>
              <InlineCitationCarouselHeader>
                <InlineCitationCarouselPrev />
                <InlineCitationCarouselNext />
                <InlineCitationCarouselIndex />
              </InlineCitationCarouselHeader>
              <InlineCitationCarouselContent>
                {data.sources.map((s) => (
                  <InlineCitationCarouselItem key={s.url}>
                    <InlineCitationSource description={s.description} title={s.title} url={s.url} />
                    <InlineCitationQuote>{data.quote}</InlineCitationQuote>
                  </InlineCitationCarouselItem>
                ))}
              </InlineCitationCarouselContent>
            </InlineCitationCarousel>
          </InlineCitationCardBody>
        </InlineCitationCard>
      </InlineCitation>
      .
    </p>
  )
}

export function PlanPart({ data, onStart }: { data: ChatDataParts["plan"]; onStart: () => void }) {
  return (
    <Plan defaultOpen>
      <PlanHeader>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <ListTodoIcon className="size-4" />
            <PlanTitle>{data.title}</PlanTitle>
          </div>
          <PlanDescription>{data.description}</PlanDescription>
        </div>
        <PlanTrigger />
      </PlanHeader>
      <PlanContent>
        <ol className="flex list-inside list-decimal flex-col gap-1 text-sm">
          {data.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </PlanContent>
      <PlanFooter className="justify-end">
        <PlanAction>
          <Button size="sm" onClick={onStart}>
            Start step 1
          </Button>
        </PlanAction>
      </PlanFooter>
    </Plan>
  )
}

export function QueuePart({ data }: { data: ChatDataParts["queue"] }) {
  return (
    <Queue>
      <QueueSection>
        <QueueSectionTrigger>
          <QueueSectionLabel count={data.todos.length} label="Todo" />
        </QueueSectionTrigger>
        <QueueSectionContent>
          <QueueList>
            {data.todos.map((todo) => (
              <QueueItem key={todo.id}>
                <div className="flex items-center gap-2">
                  <QueueItemIndicator completed={todo.done} />
                  <QueueItemContent completed={todo.done}>{todo.title}</QueueItemContent>
                </div>
                {todo.description && <QueueItemDescription completed={todo.done}>{todo.description}</QueueItemDescription>}
              </QueueItem>
            ))}
          </QueueList>
        </QueueSectionContent>
      </QueueSection>
    </Queue>
  )
}

export function QuestionPart({ data, onAnswer }: { data: ChatDataParts["question"]; onAnswer: (text: string) => void }) {
  const [answered, setAnswered] = useState<string>()
  if (answered) {
    return (
      <p className="rounded-lg border bg-card p-3 text-sm">
        <span className="text-muted-foreground">Answered: </span>
        {answered}
      </p>
    )
  }
  return (
    <Question
      selectionMode="multiple"
      onSubmit={(response) => {
        const labels = data.options.filter((o) => response.selectedValues.includes(o.value)).map((o) => o.label)
        const answer = [...labels, response.text].filter(Boolean).join(", ")
        if (!answer) return
        setAnswered(answer)
        onAnswer(`Announce the beta on: ${answer}`)
      }}
    >
      <div className="flex flex-col gap-1">
        <QuestionPrompt>{data.prompt}</QuestionPrompt>
        <QuestionDescription>{data.description}</QuestionDescription>
      </div>
      <QuestionOptions aria-label={data.prompt}>
        {data.options.map((o) => (
          <QuestionOption key={o.value} value={o.value}>
            {o.label}
          </QuestionOption>
        ))}
      </QuestionOptions>
      <QuestionInput aria-label="Other channels" placeholder="Other channels…" />
      <QuestionActions>
        <QuestionSubmit>Answer</QuestionSubmit>
      </QuestionActions>
    </Question>
  )
}

export function AgentPart({ data }: { data: ChatDataParts["agent"] }) {
  return (
    <Agent>
      <AgentHeader model={data.model} name={data.name} />
      <AgentContent>
        <AgentInstructions>{data.instructions}</AgentInstructions>
        <AgentTools multiple>
          {data.tools.map((t) => (
            <AgentTool key={t.name} tool={{ description: t.description, jsonSchema: t.schema, inputSchema: t.schema } as never} value={t.name} />
          ))}
        </AgentTools>
        <AgentOutput schema={data.output} />
      </AgentContent>
    </Agent>
  )
}
