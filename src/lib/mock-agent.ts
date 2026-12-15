import { createUIMessageStream, type LanguageModelUsage, type UIMessageStreamWriter } from "ai"

import type { ChatDataParts, ChatUIMessage, ToolOutputs } from "@/lib/chat-types"

// shortcut: scripted agent, no LLM. Replace with streamText(...).toUIMessageStream() once a provider is chosen.

export type Scenario = "research" | "build" | "debug" | "plan" | "workflow" | "voice"

export const DEFAULT_MODEL = "openai:gpt-5"

export function pickScenario(text: string): Scenario {
  const t = text.toLowerCase()
  if (/\b(test|bug|debug|error|fail|crash)/.test(t)) return "debug"
  if (/\b(build|code|component|landing|endpoint|api|ui)\b/.test(t)) return "build"
  if (/\b(plan|deploy|roadmap|launch|release)/.test(t)) return "plan"
  if (/\b(workflow|pipeline|automation|automate)/.test(t)) return "workflow"
  if (/\b(voice|audio|speak|listen|podcast|read aloud)/.test(t)) return "voice"
  return "research"
}

type Writer = UIMessageStreamWriter<ChatUIMessage>
// Demo pacing, slow enough to watch the spinner and streaming. Tests pass NO_DELAYS.
export const DELAYS = { thinkMs: 2500, tokenMs: 24 }
export const NO_DELAYS = { thinkMs: 0, tokenMs: 0 }
type Options = { model?: string; delays?: typeof DELAYS }

const wait = (ms: number) => (ms ? new Promise((r) => setTimeout(r, ms)) : undefined)

export function mockAgentStream(messages: ChatUIMessage[], { model = DEFAULT_MODEL, delays = DELAYS }: Options = {}) {
  return createUIMessageStream<ChatUIMessage>({
    // Lets a reply after a tool approval continue the same assistant message instead of starting a copy.
    originalMessages: messages,
    execute: async ({ writer }) => {
      const ctx = { writer, sleep: () => wait(delays.tokenMs), ids: 0 }

      // "Thinking" before the first chunk keeps the chat in its submitted state.
      await wait(delays.thinkMs)
      writer.write({ type: "start", messageMetadata: { model } })
      const last = messages.at(-1)
      if (last?.role === "assistant") {
        await continueAfterApproval(ctx, last)
      } else {
        const text = last?.parts.map((p) => (p.type === "text" ? p.text : "")).join(" ") ?? ""
        const files = last?.parts.filter((p) => p.type === "file").length ?? 0
        await scenarios[pickScenario(text)](ctx, text, files)
      }
      writer.write({ type: "finish", messageMetadata: { model, usage: usageFor(messages) } })
    },
  })
}

type Ctx = { writer: Writer; sleep: () => Promise<unknown> | undefined; ids: number }

const id = (ctx: Ctx, prefix: string) => `${prefix}-${++ctx.ids}`

async function text(ctx: Ctx, body: string) {
  const partId = id(ctx, "text")
  ctx.writer.write({ type: "text-start", id: partId })
  for (const word of body.match(/\S+\s*/g) ?? []) {
    ctx.writer.write({ type: "text-delta", id: partId, delta: word })
    await ctx.sleep()
  }
  ctx.writer.write({ type: "text-end", id: partId })
}

async function reasoning(ctx: Ctx, body: string) {
  const partId = id(ctx, "reasoning")
  ctx.writer.write({ type: "reasoning-start", id: partId })
  for (const word of body.match(/\S+\s*/g) ?? []) {
    ctx.writer.write({ type: "reasoning-delta", id: partId, delta: word })
    await ctx.sleep()
  }
  ctx.writer.write({ type: "reasoning-end", id: partId })
}

async function tool<K extends keyof ToolOutputs>(ctx: Ctx, name: K, input: unknown, output: ToolOutputs[K]) {
  const toolCallId = id(ctx, `call-${name}`)
  ctx.writer.write({ type: "tool-input-start", toolCallId, toolName: name })
  await ctx.sleep()
  ctx.writer.write({ type: "tool-input-available", toolCallId, toolName: name, input })
  await ctx.sleep()
  ctx.writer.write({ type: "tool-output-available", toolCallId, output })
}

function data<K extends keyof ChatDataParts>(ctx: Ctx, name: K, value: ChatDataParts[K]) {
  ctx.writer.write({ type: `data-${name}`, id: id(ctx, name), data: value } as Parameters<Writer["write"]>[0])
}

function usageFor(messages: ChatUIMessage[]): LanguageModelUsage {
  const chars = JSON.stringify(messages).length
  const inputTokens = 1200 + Math.round(chars / 4)
  const outputTokens = 900
  return {
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
    inputTokenDetails: { noCacheTokens: inputTokens - 512, cacheReadTokens: 512, cacheWriteTokens: 0 },
    outputTokenDetails: { textTokens: outputTokens - 240, reasoningTokens: 240 },
  }
}

const scenarios: Record<Scenario, (ctx: Ctx, prompt: string, files: number) => Promise<void>> = {
  async research(ctx, prompt, files) {
    await reasoning(
      ctx,
      `The user asked: "${prompt}". I'll search for a few reliable sources, cross-check them, then answer with a short explanation, an example and citations.`
    )
    await tool(ctx, "webSearch", { query: prompt }, {
      steps: [
        { label: "Searching the web", results: ["https://en.wikipedia.org", "https://developer.mozilla.org", "https://arxiv.org"] },
        { label: "Reading the top 3 results", results: [] },
        { label: "Cross-checking facts between sources", results: [] },
      ],
      image: { base64: BLOCH_SPHERE_SVG, mediaType: "image/svg+xml", caption: "A qubit on the Bloch sphere" },
    })
    for (const [url, title] of [
      ["https://en.wikipedia.org/wiki/Quantum_computing", "Quantum computing — Wikipedia"],
      ["https://developer.mozilla.org/en-US/docs/Web/JavaScript", "MDN Web Docs"],
      ["https://arxiv.org/abs/quant-ph", "arXiv quant-ph"],
    ]) {
      ctx.writer.write({ type: "source-url", sourceId: url, url, title })
    }
    await text(
      ctx,
      `${files ? `I looked at the ${files} file(s) you attached as well.\n\n` : ""}Here is the short version.\n\n` +
        `**Classical bits** are either 0 or 1. **Qubits** can be in a *superposition* of both, and several qubits can be *entangled*, so a quantum computer explores many possibilities at once and uses interference to amplify the right answers.\n\n` +
        `| Idea | Classical | Quantum |\n| --- | --- | --- |\n| Unit | bit | qubit |\n| State | 0 or 1 | a mix of 0 and 1 |\n| Strength | general purpose | search, simulation, factoring |\n\n` +
        "A tiny simulation of one qubit in superposition:\n\n```ts\nconst amplitude = 1 / Math.sqrt(2)\nconst qubit = { zero: amplitude, one: amplitude }\nconst pZero = qubit.zero ** 2 // 0.5\n```\n"
    )
    data(ctx, "citation", {
      lead: "Researchers expect the first useful advantage in chemistry and materials simulation",
      quote: "Quantum simulation of molecules is one of the most promising near-term applications.",
      sources: [
        { title: "Quantum computing", url: "https://en.wikipedia.org/wiki/Quantum_computing", description: "Overview of qubits, gates and algorithms." },
        { title: "quant-ph listing", url: "https://arxiv.org/list/quant-ph/recent", description: "Recent preprints on quantum physics and computing." },
      ],
    })
  },

  async build(ctx) {
    await reasoning(ctx, "I'll inspect the project, add the animation library, write the component, expose an API for the plans and commit the change.")
    await tool(ctx, "listFiles", { path: "." }, {
      paths: ["src/app/page.tsx", "src/app/api/plans/route.ts", "src/components/pricing-card.tsx", "src/lib/utils.ts", "package.json"],
    })
    await tool(ctx, "installPackage", { name: "motion" }, {
      name: "motion",
      newVersion: "12.4.0",
      description: "An open source animation library for React and JavaScript.",
      command: "npm install motion",
      dependencies: [{ name: "framer-motion", version: "^12.4.0" }, { name: "tslib", version: "^2.4.0" }],
    })
    data(ctx, "artifact", {
      title: "PricingCard.tsx",
      description: "Generated just now",
      language: "tsx",
      code: PRICING_CODE,
      jsx: PRICING_JSX,
      html: PRICING_HTML,
    })
    await tool(ctx, "createEndpoint", { path: "/api/plans" }, {
      method: "GET",
      path: "/api/plans",
      description: "List the pricing plans shown on the card.",
      requestBody: [],
      responseBody: [
        { name: "id", type: "string", required: true, description: "Plan id" },
        { name: "name", type: "string", required: true },
        { name: "price", type: "number", required: true, description: "Monthly price in USD" },
        { name: "features", type: "array", description: "Feature bullet points" },
      ],
    })
    await tool(ctx, "readEnv", { file: ".env.local" }, {
      variables: [
        { name: "DATABASE_URL", value: "postgres://app:secret@localhost:5432/app", required: true },
        { name: "STRIPE_SECRET_KEY", value: "sk_test_51Habc123", required: true },
        { name: "NEXT_PUBLIC_APP_URL", value: "http://localhost:3000" },
      ],
    })
    await tool(ctx, "gitCommit", { message: "feat: add pricing card" }, {
      hash: "8f3a2c91d4b7e6f0a1b2c3d4e5f60718293a4b5c",
      message: "feat: add pricing card with plans API",
      author: "Chatbot",
      date: new Date(Date.now() - 60_000).toISOString(),
      files: [
        { path: "src/components/pricing-card.tsx", status: "added", additions: 48, deletions: 0 },
        { path: "src/app/api/plans/route.ts", status: "added", additions: 22, deletions: 0 },
        { path: "package.json", status: "modified", additions: 1, deletions: 0 },
      ],
    })
    await text(ctx, "Done. The **pricing card** is in `src/components/pricing-card.tsx`, the plans come from `GET /api/plans`, and everything is committed. Open the artifact above to preview it.")
  },

  async debug(ctx) {
    await reasoning(ctx, "Run the test suite first, reproduce the failing case in a sandbox, then rebuild to confirm the fix.")
    await tool(ctx, "runTests", { command: "npm test" }, {
      summary: { passed: 7, failed: 1, skipped: 1, total: 9, duration: 1840 },
      suites: [
        {
          name: "api/chat",
          status: "passed",
          tests: [
            { name: "streams a reply", status: "passed", duration: 42 },
            { name: "rejects an empty message", status: "passed", duration: 8 },
            { name: "continues after approval", status: "passed", duration: 31 },
          ],
        },
        {
          name: "lib/price",
          status: "failed",
          tests: [
            { name: "formats whole dollars", status: "passed", duration: 3 },
            { name: "formats cents", status: "failed", duration: 5, error: "Expected \"$9.90\" but received \"$9.9\"" },
            { name: "formats other currencies", status: "skipped" },
          ],
        },
      ],
    })
    const toolCallId = id(ctx, "call-runScript")
    const code = "export function formatPrice(value: number) {\n  return `$${value}`\n}\n\nformatPrice(undefined as unknown as number).toFixed(2)\n"
    ctx.writer.write({ type: "tool-input-start", toolCallId, toolName: "runScript" })
    ctx.writer.write({ type: "tool-input-available", toolCallId, toolName: "runScript", input: { code, language: "ts" } })
    await ctx.sleep()
    ctx.writer.write({ type: "tool-output-error", toolCallId, errorText: STACK_TRACE })
    await tool(ctx, "runCommand", { command: "npm run build" }, { output: BUILD_OUTPUT, exitCode: 0 })
    await text(ctx, "The failing test came from `formatPrice` not padding cents. I switched it to `Intl.NumberFormat`, the build passes, and the remaining skipped test needs currency data.")
  },

  async plan(ctx) {
    await reasoning(ctx, "Break the launch into steps, list the work items, and ask which channels to announce on before deploying.")
    data(ctx, "plan", {
      title: "Launch the chatbot beta",
      description: "Ship a private beta to 50 users in two weeks, then open it up.",
      steps: ["Freeze features and fix P0 bugs", "Deploy a preview and run a smoke test", "Invite 50 beta users", "Collect feedback and decide on GA"],
    })
    data(ctx, "tasks", {
      title: "Found 3 files to update",
      items: [
        { text: "Read the deployment config", file: "vercel.json" },
        { text: "Update the changelog", file: "CHANGELOG.md" },
        { text: "Add the beta banner", file: "src/app/layout.tsx" },
      ],
    })
    data(ctx, "queue", {
      todos: [
        { id: "t1", title: "Fix streaming reconnect", description: "Resume the stream after a network drop", done: true },
        { id: "t2", title: "Write onboarding email", done: false },
        { id: "t3", title: "Set up error monitoring", description: "Alerts for 5xx above 1%", done: false },
      ],
    })
    data(ctx, "agent", {
      name: "Release assistant",
      model: DEFAULT_MODEL,
      instructions: "You prepare releases: check the changelog, deploy a preview, and ask before anything goes to production.",
      tools: [
        { name: "deployPreview", description: "Deploy the current branch to a preview URL", schema: { type: "object", properties: { branch: { type: "string" } } } },
        { name: "readChangelog", description: "Read CHANGELOG.md", schema: { type: "object", properties: {} } },
      ],
      output: "z.object({ url: z.string().url(), status: z.enum(['ready', 'failed']) })",
    })
    data(ctx, "question", {
      prompt: "Where should we announce the beta?",
      description: "Pick any channels, or add your own.",
      options: [
        { value: "email", label: "Email list" },
        { value: "x", label: "X / Twitter" },
        { value: "discord", label: "Discord" },
      ],
    })
    const toolCallId = id(ctx, "call-deployPreview")
    ctx.writer.write({ type: "tool-input-start", toolCallId, toolName: "deployPreview" })
    ctx.writer.write({ type: "tool-input-available", toolCallId, toolName: "deployPreview", input: { branch: "release/beta" } })
    ctx.writer.write({ type: "tool-approval-request", toolCallId, approvalId: `approval-${toolCallId}` })
  },

  async workflow(ctx) {
    await reasoning(ctx, "Model the support flow as a graph: intake, classify, then either answer automatically or hand off to a human.")
    data(ctx, "workflow", {
      nodes: [
        { id: "start", label: "New ticket", description: "Email or chat", x: 0, y: 0 },
        { id: "classify", label: "Classify", description: "LLM picks a category", x: 320, y: 0 },
        { id: "answer", label: "Auto-answer", description: "From the help center", x: 640, y: -110 },
        { id: "human", label: "Human handoff", description: "Assign to on-call", x: 640, y: 110 },
        { id: "done", label: "Resolved", description: "Close and survey", x: 960, y: 0 },
      ],
      edges: [
        { id: "e1", source: "start", target: "classify", kind: "animated" },
        { id: "e2", source: "classify", target: "answer", kind: "animated" },
        { id: "e3", source: "classify", target: "human", kind: "temporary" },
        { id: "e4", source: "answer", target: "done", kind: "animated" },
        { id: "e5", source: "human", target: "done", kind: "temporary" },
      ],
    })
    await text(ctx, "Here is the support workflow. Solid edges run automatically; dashed edges only fire when the classifier is unsure.")
  },

  async voice(ctx) {
    await reasoning(ctx, "Generate a short spoken summary and return it with a word-level transcript.")
    data(ctx, "audio", { src: TONE_WAV, segments: TRANSCRIPT })
    await text(ctx, "Here is your audio summary. Click any word in the transcript to jump to it.")
  },
}

async function continueAfterApproval(ctx: Ctx, last: ChatUIMessage) {
  const pending = last.parts.find(
    (p) => p.type === "tool-deployPreview" && p.state === "approval-responded"
  )
  if (!pending || pending.type !== "tool-deployPreview" || pending.state !== "approval-responded") {
    await text(ctx, "Nothing is waiting for approval.")
    return
  }
  if (pending.approval.approved) {
    ctx.writer.write({ type: "tool-output-available", toolCallId: pending.toolCallId, output: { url: "https://beta-preview.example.com" } })
    await text(ctx, "Deployed. The preview is live at https://beta-preview.example.com.")
  } else {
    ctx.writer.write({ type: "tool-output-denied", toolCallId: pending.toolCallId })
    await text(ctx, "Okay, I won't deploy. Tell me when you're ready.")
  }
}

const BLOCH_SPHERE_SVG = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="0 0 320 240"><rect width="320" height="240" fill="#f5f5f4"/><circle cx="160" cy="120" r="90" fill="none" stroke="#047857" stroke-width="2"/><ellipse cx="160" cy="120" rx="90" ry="28" fill="none" stroke="#a8a29e" stroke-dasharray="4 4"/><line x1="160" y1="20" x2="160" y2="220" stroke="#78716c"/><line x1="160" y1="120" x2="222" y2="62" stroke="#047857" stroke-width="3"/><circle cx="222" cy="62" r="6" fill="#047857"/><text x="166" y="18" font-family="monospace" font-size="14" fill="#1c1917">|0⟩</text><text x="166" y="236" font-family="monospace" font-size="14" fill="#1c1917">|1⟩</text><text x="230" y="58" font-family="monospace" font-size="14" fill="#047857">ψ</text></svg>`
).toString("base64")

const PRICING_JSX = `<div className="max-w-xs rounded-lg border bg-card p-5 text-card-foreground">
  <p className="text-sm text-muted-foreground">Pro</p>
  <p className="mt-1 text-3xl font-semibold">$19<span className="text-sm font-normal text-muted-foreground">/month</span></p>
  <ul className="mt-4 flex flex-col gap-2 text-sm">
    <li>Unlimited conversations</li>
    <li>Priority models</li>
    <li>File uploads up to 50 MB</li>
  </ul>
  <button className="mt-5 w-full rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">Upgrade</button>
</div>`

const PRICING_CODE = `export function PricingCard() {
  return (
${PRICING_JSX.split("\n").map((l) => `    ${l}`).join("\n")}
  )
}
`

const PRICING_HTML = `<!doctype html><html><body style="margin:0;display:grid;place-items:center;height:100vh;font-family:system-ui;background:#fafaf9"><div style="width:240px;border:1px solid #e7e5e4;border-radius:4px;padding:20px;background:#fff"><p style="margin:0;color:#78716c;font-size:14px">Pro</p><p style="margin:4px 0 0;font-size:30px;font-weight:600">$19<span style="font-size:14px;color:#78716c;font-weight:400">/month</span></p><ul style="padding-left:18px;font-size:14px;line-height:1.8"><li>Unlimited conversations</li><li>Priority models</li><li>File uploads up to 50 MB</li></ul><button style="width:100%;border:0;border-radius:4px;padding:8px;background:#047857;color:#fff">Upgrade</button></div></body></html>`

const STACK_TRACE = `TypeError: Cannot read properties of undefined (reading 'toFixed')
    at formatPrice (/sandbox/src/lib/price.ts:2:17)
    at Object.<anonymous> (/sandbox/src/lib/price.ts:5:1)
    at Module._compile (node:internal/modules/cjs/loader:1554:14)
    at node:internal/main/run_main_module:36:49`

const BUILD_OUTPUT = [
  "\u001b[36m$ npm run build\u001b[0m",
  "> next build",
  "",
  "\u001b[32m✓\u001b[0m Compiled successfully in 2.1s",
  "\u001b[32m✓\u001b[0m Linting and checking validity of types",
  "\u001b[32m✓\u001b[0m Generating static pages (5/5)",
  "",
  "Route (app)          Size",
  "┌ ○ /                 4.2 kB",
  "└ ƒ /api/chat         0 B",
].join("\n")

const TRANSCRIPT = (() => {
  const words = "Your beta launch is on track. Three tasks remain, and the preview deploy is waiting for approval.".split(" ")
  const step = 4 / words.length
  return words.map((word, i) => ({ text: `${word} `, startSecond: +(i * step).toFixed(2), endSecond: +((i + 1) * step).toFixed(2) }))
})()

// A 4 s, 8 kHz, 16-bit mono WAV: a soft two-tone chime, so the player has real audio without a TTS provider.
const TONE_WAV = (() => {
  const rate = 8000
  const samples = rate * 4
  const buf = Buffer.alloc(44 + samples * 2)
  buf.write("RIFF", 0)
  buf.writeUInt32LE(36 + samples * 2, 4)
  buf.write("WAVEfmt ", 8)
  buf.writeUInt32LE(16, 16)
  buf.writeUInt16LE(1, 20)
  buf.writeUInt16LE(1, 22)
  buf.writeUInt32LE(rate, 24)
  buf.writeUInt32LE(rate * 2, 28)
  buf.writeUInt16LE(2, 32)
  buf.writeUInt16LE(16, 34)
  buf.write("data", 36)
  buf.writeUInt32LE(samples * 2, 40)
  for (let i = 0; i < samples; i++) {
    const t = i / rate
    const freq = t % 1 < 0.5 ? 523.25 : 659.25
    const envelope = Math.exp(-6 * (t % 0.5))
    buf.writeInt16LE(Math.round(Math.sin(2 * Math.PI * freq * t) * envelope * 6000), 44 + i * 2)
  }
  return `data:audio/wav;base64,${buf.toString("base64")}`
})()
