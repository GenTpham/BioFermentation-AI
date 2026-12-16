---
status: accepted
---

# Curated Domain-Tool Agent, Closed-Corpus Active-Only RAG, and Mechanical Evidence Snapshot Grounding

We build the Vietnamese AI Assistant as a **single tool-calling orchestrator** in the Next.js AI SDK BFF backed by **curated, parameterized read-only FastAPI domain tools** (zero LLM-generated SQL in MVP) and **deterministic FastAPI pipelines** for heavy `deviation_diagnosis`, `doe_plan`, and `technical_report` workflows. Retrieval runs over a **strictly closed internal corpus** of `active`-version `Knowledge Document`s and **approved** historical reports/proposals using PostgreSQL hybrid search (dense `pgvector`/`pgvectorscale` + Vietnamese diacritic-aware lexical FTS/`pg_trgm` fused via RRF + cross-encoder reranking) with mandatory `Organization`/`Lab` SQL pre-filtering, while every `AI Proposal` undergoes **mechanical server-side `Evidence Snapshot` citation verification** and hard missing-data refusal before persisting as a `draft`.

## Considered Options

- **General read-only Text-to-SQL agent over PostgreSQL/TimescaleDB:** High ad-hoc query flexibility, but exposes risk of SQL injection, broken `Elapsed Fermentation Time (EFT)` / canonical-unit joins, bypasses or complicates `ADR-0003` `SECURITY DEFINER` `Telemetry` wrappers, and degrades reliability on On-Premise `Qwen3.5` models.
- **Autonomous multi-agent supervisor (Analyst + RAG + Writer + Critic sub-agents):** Expressive for open-ended research, but introduces unpredictable latency, token amplification, non-deterministic report layouts, and difficult regulatory provenance auditing across Cloud Claude and On-Premise `Qwen3.5`.
- **Open-corpus RAG (live web search + indexing all historical `AI Proposal`s including drafts/rejections):** Broadens recall, but creates severe biological safety and self-reinforcement hazards by citing unverified external pages or rejected AI outputs as lab truth, and fails air-gapped On-Premise parity.
- **Prompt-only grounding without mechanical citation verification:** Faster to prototype, but cannot prevent hallucinated citation IDs or unbacked operational advice from entering `Domain Reviewer` queues.
- **Curated domain tools + single orchestrator & deterministic heavy pipelines + closed `active`-only hybrid RAG + mechanical `Evidence Snapshot` verification (chosen):** Guarantees RBAC/`SECURITY DEFINER`/`EFT`/unit invariants on every read, prevents unverified or superseded SOPs/proposals from polluting retrieval, enforces hard missing-data refusal and verifiable citations at the FastAPI boundary, and behaves consistently across AWS Bedrock Claude and On-Premise vLLM `Qwen3.5`.

## Consequences

- Every chat tool call against `Batch`, `Telemetry`, `Lab Sample`, `Batch Event`, `Media Formulation`, or `Knowledge Document` data emits deterministic short citation handles into a turn-scoped `Evidence Snapshot`; FastAPI rejects any `AI Proposal` containing an unverified citation ID or physically impossible parameter value (auto-retrying once before refusing).
- Unapproved (`draft`, `pending_review`, `rejected`, `superseded`) `AI Proposal`s and `superseded`/`archived` `Knowledge Document` versions are excluded from default RAG indexing/retrieval; external scientific literature search (PubMed/Europe PMC) is deferred to Phase 2 as an opt-in, `Org Admin`-controlled, visually separated tool.
- Heavy analytics/ML and multi-section report requests inside an `Assistant Thread` enqueue `Procrastinate` jobs on `worker-ml`/`worker-io` and stream live status via SSE (`GET /api/v1/jobs/{id}/events`) rather than blocking the Next.js chat HTTP stream.
- `Lab Operator` and `Viewer` roles receive read-only Q&A tools only; `draft_ai_proposal` is restricted to `Researcher` and `Domain Reviewer` roles, and actionable chat recommendations must never bypass `AI Proposal` `draft` → `pending_review` governance.
- A golden Vietnamese/English fermentation evaluation suite (citation fidelity, ≥98% missing-data refusal on unbacked prescriptions, prompt-injection resistance, and JSON schema compliance) gates both Cloud and On-Premise model/prompt updates.
