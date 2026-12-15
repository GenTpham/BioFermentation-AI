# AI Elements in the chat UI

All 49 components from the `@ai-elements` registry (`npx shadcn@latest add @ai-elements/all`) live in
`src/components/ai-elements/` and every one is used in the app. The backend (`src/app/api/chat/route.ts` +
`src/lib/mock-agent.ts`) streams AI SDK UI messages from a scripted agent; the prompt picks a scenario:
**research** (default), **build** ("build/code/component/api"), **debug** ("test/bug/error"), **plan**
("plan/deploy/launch"), **workflow** ("workflow/pipeline/automate"), **voice** ("voice/audio/speak").
The empty state offers one suggestion per scenario.

| Element | Where it is used |
| --- | --- |
| Conversation (+ Content, EmptyState, ScrollButton, Download) | Message list, welcome screen, jump-to-latest button, header download button (`chat.tsx`) |
| Message (+ Content, Actions, Action, Toolbar, Branch*, Response) | Every message; copy / regenerate actions; earlier versions after Regenerate via the branch selector; markdown answers (`chat.tsx`, `chat-parts.tsx`) |
| PromptInput (+ attachments menu, screenshot, Submit/stop) | Composer: Enter sends, Shift+Enter new line, drag-and-drop/paste files (`chat-composer.tsx`) |
| Attachments | Pending files in the composer (with hover card) and file parts in sent messages |
| ModelSelector | Model picker in the composer; the model is sent with each request |
| SpeechInput | Dictation button in the composer |
| MicSelector | Microphone picker in the composer (desktop) |
| VoiceSelector | Reply-voice picker in the composer (desktop) |
| Suggestion | Prompt suggestions on the welcome screen |
| Persona | Animated assistant on the welcome screen (idle / thinking) |
| Shimmer | "Thinking…" state before the first token |
| Context | Token usage and cost in the header (from message metadata) |
| Reasoning | Every reasoning part |
| Sources | Source URL parts (research) |
| InlineCitation | Cited sentence with source carousel (research) |
| ChainOfThought | Web search tool steps with search-result badges (research) |
| Image | Generated Bloch-sphere diagram inside the chain of thought (research) |
| CodeBlock | Tool parameters/results, artifact code tab, sandbox code tab |
| Tool | Generic tool call card for every other tool |
| FileTree | `listFiles` result (build) |
| PackageInfo + Snippet | `installPackage` result and its install command (build) |
| Artifact | Generated `PricingCard.tsx` with copy/download (build) |
| WebPreview | Artifact "Preview" tab (sandboxed `srcDoc`) with console (build) |
| JSXPreview | Artifact "Live JSX" tab (build) |
| SchemaDisplay | `createEndpoint` result (build) |
| EnvironmentVariables | `readEnv` result with show/hide and copy (build) |
| Commit | `gitCommit` result (build) |
| TestResults | `runTests` result with suites and failures (debug) |
| Sandbox + StackTrace | `runScript` tool that errors: code tab + parsed stack trace (debug) |
| Terminal | `runCommand` ANSI build output (debug) |
| Plan | Launch plan with "Start step 1" action that sends a message (plan) |
| Task | Files-to-update list (plan) |
| Queue | Todo list (plan) |
| Agent | Release-assistant definition with tools and output schema (plan) |
| Question | Multi-select question; the answer is sent as the next user message (plan) |
| Confirmation | Approve / reject the `deployPreview` tool; approval resumes the same answer (plan) |
| Checkpoint | After earlier tool-using answers: "Restore checkpoint" drops later messages |
| OpenIn (open-in-chat) | "Open in chat" menu on assistant messages (ChatGPT, Claude, Cursor, T3, Scira, v0) |
| Canvas, Node, Edge, Connection, Controls, Panel, Toolbar | Support-workflow graph (workflow, `workflow-view.tsx`) |
| AudioPlayer + Transcription | Generated audio with a clickable word-level transcript (voice) |

Not in the current registry, so not integrated: **Loader**, **Actions**, **Branch** and **Response** as
separate items. Upstream folded Actions/Branch/Response into `message.tsx` (used above) and replaced
Loader with Shimmer/Spinner.

Local changes to vendored files (Base UI instead of Radix, AI SDK v7): hover-card delays moved to the
trigger, menu items use `onClick`, Plan trigger props, Voice selector `onOpenChange`, `usage` token
detail fields, `Tool` description type, and `ToolInput` no longer crashes while input is streaming.
