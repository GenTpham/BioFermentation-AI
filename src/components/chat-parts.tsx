"use client"

import { useRef, useState } from "react"
import type { ToolUIPart } from "ai"
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  GlobeIcon,
  ImageIcon,
  ListTodoIcon,
  RefreshCwIcon,
  SearchIcon,
  XIcon,
} from "lucide-react"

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
  Artifact,
  ArtifactAction,
  ArtifactActions,
  ArtifactContent,
  ArtifactDescription,
  ArtifactHeader,
  ArtifactTitle,
} from "@/components/ai-elements/artifact"
import { Attachment, AttachmentPreview, Attachments } from "@/components/ai-elements/attachments"
import {
  AudioPlayer,
  AudioPlayerControlBar,
  AudioPlayerDurationDisplay,
  AudioPlayerElement,
  AudioPlayerMuteButton,
  AudioPlayerPlayButton,
  AudioPlayerSeekBackwardButton,
  AudioPlayerSeekForwardButton,
  AudioPlayerTimeDisplay,
  AudioPlayerTimeRange,
  AudioPlayerVolumeRange,
} from "@/components/ai-elements/audio-player"
import {
  ChainOfThought,
  ChainOfThoughtContent,
  ChainOfThoughtHeader,
  ChainOfThoughtImage,
  ChainOfThoughtSearchResult,
  ChainOfThoughtSearchResults,
  ChainOfThoughtStep,
} from "@/components/ai-elements/chain-of-thought"
import { CodeBlock, CodeBlockCopyButton } from "@/components/ai-elements/code-block"
import {
  Commit,
  CommitActions,
  CommitAuthor,
  CommitAuthorAvatar,
  CommitContent,
  CommitCopyButton,
  CommitFile,
  CommitFileAdditions,
  CommitFileChanges,
  CommitFileDeletions,
  CommitFileIcon,
  CommitFileInfo,
  CommitFilePath,
  CommitFiles,
  CommitFileStatus,
  CommitHash,
  CommitHeader,
  CommitInfo,
  CommitMessage,
  CommitMetadata,
  CommitSeparator,
  CommitTimestamp,
} from "@/components/ai-elements/commit"
import {
  Confirmation,
  ConfirmationAccepted,
  ConfirmationAction,
  ConfirmationActions,
  ConfirmationRejected,
  ConfirmationRequest,
  ConfirmationTitle,
} from "@/components/ai-elements/confirmation"
import {
  EnvironmentVariable,
  EnvironmentVariableCopyButton,
  EnvironmentVariableGroup,
  EnvironmentVariableName,
  EnvironmentVariableRequired,
  EnvironmentVariables,
  EnvironmentVariablesContent,
  EnvironmentVariablesHeader,
  EnvironmentVariablesTitle,
  EnvironmentVariablesToggle,
  EnvironmentVariableValue,
} from "@/components/ai-elements/environment-variables"
import { FileTree, FileTreeFile, FileTreeFolder } from "@/components/ai-elements/file-tree"
import { Image } from "@/components/ai-elements/image"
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
import { JSXPreview, JSXPreviewContent, JSXPreviewError } from "@/components/ai-elements/jsx-preview"
import { MessageResponse } from "@/components/ai-elements/message"
import {
  PackageInfo,
  PackageInfoChangeType,
  PackageInfoContent,
  PackageInfoDependencies,
  PackageInfoDependency,
  PackageInfoDescription,
  PackageInfoHeader,
  PackageInfoName,
  PackageInfoVersion,
} from "@/components/ai-elements/package-info"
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
import {
  Sandbox,
  SandboxContent,
  SandboxHeader,
  SandboxTabContent,
  SandboxTabs,
  SandboxTabsBar,
  SandboxTabsList,
  SandboxTabsTrigger,
} from "@/components/ai-elements/sandbox"
import {
  SchemaDisplay,
  SchemaDisplayContent,
  SchemaDisplayDescription,
  SchemaDisplayHeader,
  SchemaDisplayMethod,
  SchemaDisplayPath,
  SchemaDisplayResponse,
} from "@/components/ai-elements/schema-display"
import { Snippet, SnippetAddon, SnippetCopyButton, SnippetInput, SnippetText } from "@/components/ai-elements/snippet"
import { Source, Sources, SourcesContent, SourcesTrigger } from "@/components/ai-elements/sources"
import {
  StackTrace,
  StackTraceActions,
  StackTraceContent,
  StackTraceCopyButton,
  StackTraceError,
  StackTraceErrorMessage,
  StackTraceErrorType,
  StackTraceExpandButton,
  StackTraceFrames,
  StackTraceHeader,
} from "@/components/ai-elements/stack-trace"
import { Task, TaskContent, TaskItem, TaskItemFile, TaskTrigger } from "@/components/ai-elements/task"
import {
  Terminal,
  TerminalActions,
  TerminalContent,
  TerminalCopyButton,
  TerminalHeader,
  TerminalStatus,
  TerminalTitle,
} from "@/components/ai-elements/terminal"
import {
  Test,
  TestError,
  TestDuration,
  TestErrorMessage,
  TestName,
  TestResults,
  TestResultsContent,
  TestResultsDuration,
  TestResultsHeader,
  TestResultsProgress,
  TestResultsSummary,
  TestSuite,
  TestSuiteContent,
  TestStatus,
  TestSuiteName,
} from "@/components/ai-elements/test-results"
import { Tool, ToolContent, ToolHeader, ToolInput, ToolOutput } from "@/components/ai-elements/tool"
import { Transcription, TranscriptionSegment } from "@/components/ai-elements/transcription"
import {
  WebPreview,
  WebPreviewBody,
  WebPreviewConsole,
  WebPreviewNavigation,
  WebPreviewNavigationButton,
  WebPreviewUrl,
} from "@/components/ai-elements/web-preview"
import { WorkflowView } from "@/components/workflow-view"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { ChatDataParts, ChatUIMessage, ToolOutputs } from "@/lib/chat-types"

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
      return (
        <Reasoning isStreaming={streaming && part.state === "streaming"}>
          <ReasoningTrigger />
          <ReasoningContent>{part.text}</ReasoningContent>
        </Reasoning>
      )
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
      return (
        <Task>
          <TaskTrigger title={part.data.title} />
          <TaskContent>
            {part.data.items.map((item) => (
              <TaskItem key={item.text}>
                {item.text} {item.file && <TaskItemFile>{item.file}</TaskItemFile>}
              </TaskItem>
            ))}
          </TaskContent>
        </Task>
      )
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

function ToolPart({ part, actions }: { part: ToolUIPart; actions: PartActions }) {
  const name = part.type.slice("tool-".length)
  const done = part.state === "output-available"

  if (name === "webSearch") {
    const result = done ? (part.output as ToolOutputs["webSearch"]) : undefined
    return (
      <ChainOfThought defaultOpen>
        <ChainOfThoughtHeader />
        <ChainOfThoughtContent>
          {!done && <ChainOfThoughtStep icon={SearchIcon} label="Searching the web…" status="active" />}
          {result?.steps.map((step, i) => (
            <ChainOfThoughtStep key={step.label} icon={i === 0 ? SearchIcon : GlobeIcon} label={step.label} status="complete">
              {step.results.length > 0 && (
                <ChainOfThoughtSearchResults>
                  {step.results.map((url) => (
                    <ChainOfThoughtSearchResult key={url}>{new URL(url).hostname}</ChainOfThoughtSearchResult>
                  ))}
                </ChainOfThoughtSearchResults>
              )}
            </ChainOfThoughtStep>
          ))}
          {result && (
            <ChainOfThoughtStep icon={ImageIcon} label="Drew a diagram for the answer" status="complete">
              <ChainOfThoughtImage caption={result.image.caption}>
                <Image {...result.image} uint8Array={new Uint8Array()} alt={result.image.caption} className="max-w-xs border" />
              </ChainOfThoughtImage>
            </ChainOfThoughtStep>
          )}
        </ChainOfThoughtContent>
      </ChainOfThought>
    )
  }

  if (name === "runScript") {
    const input = part.input as ToolOutputs["runScript"] | undefined
    return (
      <Sandbox>
        <SandboxHeader state={part.state} title="price.ts" />
        <SandboxContent>
          <SandboxTabs defaultValue="output">
            <SandboxTabsBar>
              <SandboxTabsList>
                <SandboxTabsTrigger value="code">Code</SandboxTabsTrigger>
                <SandboxTabsTrigger value="output">Output</SandboxTabsTrigger>
              </SandboxTabsList>
            </SandboxTabsBar>
            <SandboxTabContent value="code">
              <CodeBlock className="border-0" code={input?.code ?? ""} language="typescript">
                <CodeBlockCopyButton />
              </CodeBlock>
            </SandboxTabContent>
            <SandboxTabContent value="output">
              {part.state === "output-error" ? (
                <StackTrace className="rounded-none border-0" defaultOpen trace={part.errorText}>
                  <StackTraceHeader>
                    <StackTraceError>
                      <StackTraceErrorType />
                      <StackTraceErrorMessage />
                    </StackTraceError>
                    <StackTraceActions>
                      <StackTraceCopyButton />
                      <StackTraceExpandButton />
                    </StackTraceActions>
                  </StackTraceHeader>
                  <StackTraceContent>
                    <StackTraceFrames />
                  </StackTraceContent>
                </StackTrace>
              ) : (
                <p className="p-4 text-sm text-muted-foreground">Running…</p>
              )}
            </SandboxTabContent>
          </SandboxTabs>
        </SandboxContent>
      </Sandbox>
    )
  }

  return (
    <Tool defaultOpen={name !== "readEnv"}>
      <ToolHeader state={part.state} type={part.type} />
      <ToolContent>
        <ToolInput input={part.input} />
        {name === "deployPreview" && <DeployApproval part={part} onRespond={actions.respondToApproval} />}
        <ToolOutput errorText={part.state === "output-error" ? part.errorText : undefined} output={done ? renderToolOutput(name, part.output) : undefined} />
      </ToolContent>
    </Tool>
  )
}

function DeployApproval({ part, onRespond }: { part: ToolUIPart; onRespond: PartActions["respondToApproval"] }) {
  if (!part.approval) return null
  const approvalId = part.approval.id
  return (
    <Confirmation approval={part.approval} state={part.state} className="mx-4 w-auto">
      <ConfirmationTitle>
        <ConfirmationRequest>Deploy <code>release/beta</code> to a public preview URL?</ConfirmationRequest>
        <ConfirmationAccepted>
          <span className="inline-flex items-center gap-2">
            <CheckIcon className="size-4 text-primary" />
            Approved
          </span>
        </ConfirmationAccepted>
        <ConfirmationRejected>
          <span className="inline-flex items-center gap-2">
            <XIcon className="size-4 text-destructive" />
            Rejected
          </span>
        </ConfirmationRejected>
      </ConfirmationTitle>
      <ConfirmationActions>
        <ConfirmationAction variant="outline" onClick={() => onRespond(approvalId, false)}>
          Reject
        </ConfirmationAction>
        <ConfirmationAction onClick={() => onRespond(approvalId, true)}>Approve</ConfirmationAction>
      </ConfirmationActions>
    </Confirmation>
  )
}

function renderToolOutput(name: string, output: unknown) {
  switch (name) {
    case "listFiles":
      return <FilesOutput paths={(output as ToolOutputs["listFiles"]).paths} />
    case "installPackage": {
      const pkg = output as ToolOutputs["installPackage"]
      return (
        <div className="flex flex-col gap-3">
          <PackageInfo changeType="added" name={pkg.name} newVersion={pkg.newVersion}>
            <PackageInfoHeader>
              <PackageInfoName />
              <PackageInfoChangeType />
            </PackageInfoHeader>
            <PackageInfoVersion />
            <PackageInfoDescription>{pkg.description}</PackageInfoDescription>
            <PackageInfoContent>
              <PackageInfoDependencies>
                {pkg.dependencies.map((d) => (
                  <PackageInfoDependency key={d.name} name={d.name} version={d.version} />
                ))}
              </PackageInfoDependencies>
            </PackageInfoContent>
          </PackageInfo>
          <Snippet code={pkg.command}>
            <SnippetAddon>
              <SnippetText>$</SnippetText>
            </SnippetAddon>
            <SnippetInput />
            <SnippetAddon align="inline-end">
              <SnippetCopyButton />
            </SnippetAddon>
          </Snippet>
        </div>
      )
    }
    case "createEndpoint": {
      const api = output as ToolOutputs["createEndpoint"]
      return (
        <SchemaDisplay description={api.description} method={api.method} path={api.path} requestBody={api.requestBody} responseBody={api.responseBody}>
          <SchemaDisplayHeader>
            <div className="flex items-center gap-3">
              <SchemaDisplayMethod />
              <SchemaDisplayPath />
            </div>
          </SchemaDisplayHeader>
          <SchemaDisplayDescription />
          <SchemaDisplayContent>
            <SchemaDisplayResponse />
          </SchemaDisplayContent>
        </SchemaDisplay>
      )
    }
    case "readEnv":
      return (
        <EnvironmentVariables>
          <EnvironmentVariablesHeader>
            <EnvironmentVariablesTitle />
            <EnvironmentVariablesToggle />
          </EnvironmentVariablesHeader>
          <EnvironmentVariablesContent>
            {(output as ToolOutputs["readEnv"]).variables.map((v) => (
              <EnvironmentVariable key={v.name} name={v.name} value={v.value}>
                <EnvironmentVariableGroup>
                  <EnvironmentVariableName />
                  {v.required && <EnvironmentVariableRequired />}
                </EnvironmentVariableGroup>
                <EnvironmentVariableGroup>
                  <EnvironmentVariableValue />
                  <EnvironmentVariableCopyButton copyFormat="export" />
                </EnvironmentVariableGroup>
              </EnvironmentVariable>
            ))}
          </EnvironmentVariablesContent>
        </EnvironmentVariables>
      )
    case "gitCommit": {
      const commit = output as ToolOutputs["gitCommit"]
      return (
        <Commit defaultOpen>
          <CommitHeader>
            <CommitAuthor>
              <CommitAuthorAvatar initials="CB" />
            </CommitAuthor>
            <CommitInfo>
              <CommitMessage>{commit.message}</CommitMessage>
              <CommitMetadata>
                <CommitHash>{commit.hash.slice(0, 7)}</CommitHash>
                <CommitSeparator />
                <CommitTimestamp date={new Date(commit.date)} />
              </CommitMetadata>
            </CommitInfo>
            <CommitActions>
              <CommitCopyButton hash={commit.hash} />
            </CommitActions>
          </CommitHeader>
          <CommitContent>
            <CommitFiles>
              {commit.files.map((file) => (
                <CommitFile key={file.path}>
                  <CommitFileInfo>
                    <CommitFileStatus status={file.status} />
                    <CommitFileIcon />
                    <CommitFilePath>{file.path}</CommitFilePath>
                  </CommitFileInfo>
                  <CommitFileChanges>
                    <CommitFileAdditions count={file.additions} />
                    <CommitFileDeletions count={file.deletions} />
                  </CommitFileChanges>
                </CommitFile>
              ))}
            </CommitFiles>
          </CommitContent>
        </Commit>
      )
    }
    case "runTests": {
      const run = output as ToolOutputs["runTests"]
      return (
        <TestResults summary={run.summary}>
          <TestResultsHeader>
            <TestResultsSummary />
            <TestResultsDuration />
          </TestResultsHeader>
          <div className="border-b px-4 py-3">
            <TestResultsProgress />
          </div>
          <TestResultsContent>
            {run.suites.map((suite) => (
              <TestSuite defaultOpen={suite.status === "failed"} key={suite.name} name={suite.name} status={suite.status}>
                <TestSuiteName />
                <TestSuiteContent>
                  {suite.tests.map((t) => (
                    <Test duration={t.duration} key={t.name} name={t.name} status={t.status} className="flex-wrap">
                      {/* Passing children replaces the default row, so spell it out to keep the name. */}
                      <TestStatus />
                      <TestName />
                      {t.duration !== undefined && <TestDuration />}
                      {t.error && (
                        <TestError className="basis-full">
                          <TestErrorMessage>{t.error}</TestErrorMessage>
                        </TestError>
                      )}
                    </Test>
                  ))}
                </TestSuiteContent>
              </TestSuite>
            ))}
          </TestResultsContent>
        </TestResults>
      )
    }
    case "runCommand":
      return (
        <Terminal output={(output as ToolOutputs["runCommand"]).output}>
          <TerminalHeader>
            <TerminalTitle>Build output</TerminalTitle>
            <div className="flex items-center gap-1">
              <TerminalStatus />
              <TerminalActions>
                <TerminalCopyButton />
              </TerminalActions>
            </div>
          </TerminalHeader>
          <TerminalContent />
        </Terminal>
      )
    case "deployPreview": {
      const url = (output as ToolOutputs["deployPreview"]).url
      return (
        <a className="text-sm text-primary underline underline-offset-4" href={url} rel="noreferrer" target="_blank">
          {url}
        </a>
      )
    }
    default:
      return output as ToolUIPart["output"]
  }
}

type TreeNode = { name: string; path: string; children: TreeNode[] }

function FilesOutput({ paths }: { paths: string[] }) {
  const root: TreeNode[] = []
  for (const path of paths) {
    let level = root
    path.split("/").forEach((name, i, all) => {
      const nodePath = all.slice(0, i + 1).join("/")
      let node = level.find((n) => n.name === name)
      if (!node) level.push((node = { name, path: nodePath, children: [] }))
      level = node.children
    })
  }
  const [selected, setSelected] = useState<string>()
  const folders = new Set(paths.flatMap((p) => p.split("/").slice(0, -1).map((_, i, all) => all.slice(0, i + 1).join("/"))))
  const render = (nodes: TreeNode[]) =>
    nodes.map((n) =>
      n.children.length ? (
        <FileTreeFolder key={n.path} name={n.name} path={n.path}>
          {render(n.children)}
        </FileTreeFolder>
      ) : (
        <FileTreeFile key={n.path} name={n.name} path={n.path} />
      )
    )
  return (
    <FileTree defaultExpanded={folders} onSelect={setSelected} selectedPath={selected}>
      {render(root)}
    </FileTree>
  )
}

function CitationPart({ data }: { data: ChatDataParts["citation"] }) {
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

function PlanPart({ data, onStart }: { data: ChatDataParts["plan"]; onStart: () => void }) {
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

function QueuePart({ data }: { data: ChatDataParts["queue"] }) {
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

function QuestionPart({ data, onAnswer }: { data: ChatDataParts["question"]; onAnswer: (text: string) => void }) {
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

function AgentPart({ data }: { data: ChatDataParts["agent"] }) {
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

function ArtifactPart({ data }: { data: ChatDataParts["artifact"] }) {
  const [reloads, setReloads] = useState(0)
  const download = () => {
    const url = URL.createObjectURL(new Blob([data.code], { type: "text/plain" }))
    const link = Object.assign(document.createElement("a"), { href: url, download: data.title })
    link.click()
    URL.revokeObjectURL(url)
  }
  return (
    <Artifact>
      <ArtifactHeader>
        <div>
          <ArtifactTitle>{data.title}</ArtifactTitle>
          <ArtifactDescription>{data.description}</ArtifactDescription>
        </div>
        <ArtifactActions>
          <ArtifactAction icon={CopyIcon} label="Copy" tooltip="Copy code" onClick={() => void navigator.clipboard.writeText(data.code)} />
          <ArtifactAction icon={DownloadIcon} label="Download" tooltip="Download file" onClick={download} />
        </ArtifactActions>
      </ArtifactHeader>
      <ArtifactContent className="p-0">
        <Tabs defaultValue="preview" className="gap-0">
          <TabsList className="m-2">
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="jsx">Live JSX</TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
          </TabsList>
          <TabsContent value="preview">
            <WebPreview defaultUrl="preview://pricing-card" className="h-80 rounded-none border-x-0 border-b-0">
              <WebPreviewNavigation>
                <WebPreviewNavigationButton tooltip="Reload" onClick={() => setReloads((n) => n + 1)}>
                  <RefreshCwIcon className="size-4" />
                </WebPreviewNavigationButton>
                <WebPreviewUrl readOnly />
                <WebPreviewNavigationButton tooltip="Open in new tab" onClick={() => window.open(URL.createObjectURL(new Blob([data.html], { type: "text/html" })))}>
                  <ExternalLinkIcon className="size-4" />
                </WebPreviewNavigationButton>
              </WebPreviewNavigation>
              <WebPreviewBody key={reloads} srcDoc={data.html} sandbox="" title={data.title} />
              <WebPreviewConsole logs={[{ level: "log", message: "Rendered PricingCard", timestamp: new Date() }]} />
            </WebPreview>
          </TabsContent>
          <TabsContent value="jsx" className="p-4">
            <JSXPreview jsx={data.jsx}>
              <JSXPreviewContent />
              <JSXPreviewError />
            </JSXPreview>
          </TabsContent>
          <TabsContent value="code">
            <CodeBlock className="rounded-none border-x-0 border-b-0" code={data.code} language="tsx" showLineNumbers>
              <CodeBlockCopyButton />
            </CodeBlock>
          </TabsContent>
        </Tabs>
      </ArtifactContent>
    </Artifact>
  )
}

function AudioPart({ data }: { data: ChatDataParts["audio"] }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [time, setTime] = useState(0)
  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-3">
      <AudioPlayer>
        <AudioPlayerElement ref={audio} src={data.src} onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} />
        <AudioPlayerControlBar>
          <AudioPlayerPlayButton />
          <AudioPlayerSeekBackwardButton seekOffset={1} />
          <AudioPlayerSeekForwardButton seekOffset={1} />
          <AudioPlayerTimeDisplay />
          <AudioPlayerTimeRange />
          <AudioPlayerDurationDisplay />
          <AudioPlayerMuteButton />
          <AudioPlayerVolumeRange />
        </AudioPlayerControlBar>
      </AudioPlayer>
      <Transcription
        currentTime={time}
        segments={data.segments}
        onSeek={(t) => {
          if (audio.current) audio.current.currentTime = t
        }}
      >
        {(segment, index) => <TranscriptionSegment index={index} key={segment.startSecond} segment={segment} />}
      </Transcription>
    </div>
  )
}
