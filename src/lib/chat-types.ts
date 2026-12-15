import type { LanguageModelUsage, UIMessage } from "ai"

export type ChatMetadata = {
  model?: string
  usage?: LanguageModelUsage
}

export type CitationSource = { title: string; url: string; description: string }

export type ChatDataParts = {
  citation: { lead: string; quote: string; sources: CitationSource[] }
  plan: { title: string; description: string; steps: string[] }
  tasks: { title: string; items: { text: string; file?: string }[] }
  queue: { todos: { id: string; title: string; description?: string; done: boolean }[] }
  question: {
    prompt: string
    description: string
    options: { value: string; label: string }[]
  }
  agent: {
    name: string
    model: string
    instructions: string
    tools: { name: string; description: string; schema: Record<string, unknown> }[]
    output: string
  }
  artifact: { title: string; description: string; language: string; code: string; jsx: string; html: string }
  workflow: {
    nodes: { id: string; label: string; description: string; x: number; y: number }[]
    edges: { id: string; source: string; target: string; kind: "animated" | "temporary" }[]
  }
  audio: {
    src: string
    segments: { text: string; startSecond: number; endSecond: number }[]
  }
}

export type ChatUIMessage = UIMessage<ChatMetadata, ChatDataParts>

/** Outputs of the mock agent's tools, keyed by tool name; the UI picks a renderer per tool. */
export type ToolOutputs = {
  webSearch: {
    steps: { label: string; results: string[] }[]
    image: { base64: string; mediaType: string; caption: string }
  }
  listFiles: { paths: string[] }
  installPackage: {
    name: string
    newVersion: string
    description: string
    command: string
    dependencies: { name: string; version: string }[]
  }
  createEndpoint: {
    method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
    path: string
    description: string
    requestBody: { name: string; type: string; required?: boolean; description?: string }[]
    responseBody: { name: string; type: string; required?: boolean; description?: string }[]
  }
  readEnv: { variables: { name: string; value: string; required?: boolean }[] }
  gitCommit: {
    hash: string
    message: string
    author: string
    date: string
    files: { path: string; status: "added" | "modified" | "deleted" | "renamed"; additions: number; deletions: number }[]
  }
  runTests: {
    summary: { passed: number; failed: number; skipped: number; total: number; duration: number }
    suites: {
      name: string
      status: "passed" | "failed"
      tests: { name: string; status: "passed" | "failed" | "skipped"; duration?: number; error?: string }[]
    }[]
  }
  runScript: { code: string; language: string }
  runCommand: { output: string; exitCode: number }
  deployPreview: { url: string }
}
