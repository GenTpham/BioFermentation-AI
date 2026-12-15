"use client"

import { useState } from "react"
import type { ToolUIPart } from "ai"
import { CheckIcon, GlobeIcon, ImageIcon, SearchIcon, XIcon } from "lucide-react"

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
  TestDuration,
  TestError,
  TestErrorMessage,
  TestName,
  TestResults,
  TestResultsContent,
  TestResultsDuration,
  TestResultsHeader,
  TestResultsProgress,
  TestResultsSummary,
  TestStatus,
  TestSuite,
  TestSuiteContent,
  TestSuiteName,
} from "@/components/ai-elements/test-results"
import { Tool, ToolContent, ToolHeader, ToolInput, ToolOutput } from "@/components/ai-elements/tool"
import type { ToolOutputs } from "@/lib/chat-types"

export type ToolPartActions = {
  send: (text: string) => void
  respondToApproval: (approvalId: string, approved: boolean) => void
}

export function ToolPart({ part, actions }: { part: ToolUIPart; actions: ToolPartActions }) {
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

function DeployApproval({ part, onRespond }: { part: ToolUIPart; onRespond: ToolPartActions["respondToApproval"] }) {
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
