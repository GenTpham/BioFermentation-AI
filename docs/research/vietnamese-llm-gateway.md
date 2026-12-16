# Research Report: Vietnamese-Capable LLM, Embedding, and Model Gateway Architecture (Cloud SaaS & On-Premise)

- **Issue:** [GenTpham/BioFermentation-AI#4](https://github.com/GenTpham/BioFermentation-AI/issues/4)
- **Parent Map:** [GenTpham/BioFermentation-AI#2](https://github.com/GenTpham/BioFermentation-AI/issues/2)
- **Date:** 2026-12-16
- **Scope:** Provider-agnostic LLM Gateway architectures, Vietnamese-capable Cloud LLMs with Zero-Data-Retention (ZDR) terms, self-hosted open-weights Vietnamese-capable LLMs + GPU sizing, and multilingual/Vietnamese embeddings + rerankers for BioFermentation AI's dual **Cloud SaaS** and **Private Cloud / On-Premise** deployments.

---

## 1. Executive Summary & Recommended Stack

BioFermentation AI serves Vietnamese R&D laboratories and commercial biotechnology enterprises managing proprietary **Strain** libraries, **Target Product** titers, **Experiment** designs, **Batch** records, continuous **Telemetry**, and offline **Lab Sample** measurements. Every AI-generated recommendation must be emitted as a schema-validated **AI Proposal** (using structured outputs and analytical tool calling), reviewed by an authorized **Domain Reviewer**, and permanently linked into an immutable **Audit Trail**.

Because BioFermentation AI's Next.js frontend already builds on the **Vercel AI SDK** (`ai` v7.x, `@ai-sdk/react`) and must ship identically across **Cloud SaaS** and **air-gapped / On-Premise** customer clusters without code forks, the architecture should decouple application code from model hosting via a **two-layer provider-agnostic gateway**:

1. **Application Layer (Next.js / Vercel AI SDK):** Use `createProviderRegistry` paired with `@ai-sdk/openai-compatible` (`supportsStructuredOutputs: true`) pointing at a single internal OpenAI-compatible gateway URL. Swapping between Cloud SaaS and On-Premise becomes a configuration change, not a code change.
2. **Gateway & Serving Layer:**
   - **Self-Hosted Gateway Proxy:** Run **LiteLLM Proxy** (MIT core + PostgreSQL, pinned releases) or **Bifrost** (Apache 2.0 single Go binary, ultra-low overhead) inside the deployment boundary for virtual keys, per-tenant budget caps, fallbacks, and routing. Keep **BioFermentation AI's own PostgreSQL Audit Trail** as the system of record for regulatory provenance (do not rely on LiteLLM's Enterprise-only admin audit logs).
   - **Cloud SaaS Inference (Zero-Retention-First in APAC):** Route primary workloads through **Amazon Bedrock (`ap-southeast-1`, Singapore)** — which provides **default zero prompt/completion storage and zero provider training** out of the box without bespoke ZDR negotiations — serving **Anthropic Claude Sonnet / Opus** (primary Vietnamese scientific reasoning & structured **AI Proposal** / SQL tool calling) and **Cohere Embed v4 / Rerank 3.5**. Pair with **Google Cloud Vertex AI (`asia-southeast1`, Singapore)** for **Gemini Pro / Flash** long-context multimodal SOP/PDF synthesis (with contracted abuse-monitoring opt-out and Search Grounding disabled). Avoid free-tier developer APIs and unapproved default 30-day abuse-log tiers for proprietary biotech IP.
   - **Private Cloud / On-Premise Inference:** Serve **Apache 2.0** open-weights **Qwen3.5** (`Qwen/Qwen3.5-27B-FP8` or `Qwen/Qwen3.5-35B-A3B-FP8` for primary reasoning + vision-language PDF/chromatogram reading; `Qwen/Qwen3.5-9B` or `Qwen/Qwen3-14B` for constrained single-GPU labs) on **vLLM** (`>= 0.17.0`) with continuous batching, PagedAttention, `--enable-auto-tool-choice`, `--tool-call-parser qwen3_coder`, `--reasoning-parser qwen3`, and constrained JSON Schema decoding (`--structured-outputs-config.enable_in_reasoning=True`). Use **Ollama** strictly for local developer workstations, never multi-user production.
   - **Multilingual / Vietnamese RAG Embeddings & Rerankers:**
     - **Unified On-Premise (and optional Cloud self-hosted) Standard:** **`BAAI/bge-m3`** (MIT, 568M params, 8K context, dense + sparse + multi-vector hybrid retrieval across 100+ languages) paired with **`BAAI/bge-reranker-v2-m3`** (Apache 2.0), OR **`Qwen/Qwen3-Embedding-4B` / `0.6B`** + **`Qwen/Qwen3-Reranker-4B` / `0.6B`** (Apache 2.0, 32K context, SOTA MTEB multilingual & cross-lingual Vi+En retrieval) served via **Hugging Face Text Embeddings Inference (TEI)** for maximum throughput and minimal VRAM.
     - **Cloud SaaS Managed Option:** **Cohere Embed v4 / Multilingual v3 + Rerank 3.5** via **Amazon Bedrock (`ap-southeast-1`)**.
     - **Commercial License Red Flag:** **Do NOT self-host `jinaai/jina-embeddings-v3` or `jinaai/jina-reranker-v2-base-multilingual`** from Hugging Face — both are licensed under **CC-BY-NC-4.0 (Non-Commercial)**.

### Recommended Stack Summary

| Layer | Cloud SaaS (Vietnam / APAC) | Private Cloud / On-Premise |
| :--- | :--- | :--- |
| **App SDK Abstraction** | Vercel AI SDK (`ai` + `@ai-sdk/openai-compatible` + `createProviderRegistry`, `Output.object`) | Identical codebase & registry aliases (`reasoning`, `fast`, `embed`, `rerank`) |
| **Model Gateway** | Self-hosted **LiteLLM Proxy** (pinned OSS) or **Bifrost** (Apache 2.0 Go) inside SaaS VPC | Same gateway container inside customer VPC / on-prem cluster |
| **Primary Reasoning & Tool LLM** | **Claude Sonnet 5.5 / Opus 5.5** via **AWS Bedrock (`ap-southeast-1`)** (default no prompt storage) | **Qwen3.5-35B-A3B-FP8** or **Qwen3.5-27B-FP8** (Apache 2.0) on **vLLM** |
| **Fast / High-Volume / Long-Context LLM** | **Claude Haiku 5.5** (Bedrock) or **Gemini 3.8 Flash / 3.1 Pro** via **Vertex AI (`asia-southeast1`)** (with ZDR opt-out) | **Qwen3.5-9B** or **Qwen3-14B** (Apache 2.0) on **vLLM** |
| **Embeddings (Vi + En Biotech RAG)** | **Cohere Embed v4 / Multilingual v3** (Bedrock) or self-hosted **Qwen3-Embedding-4B** / **BGE-M3** (TEI) | **Qwen3-Embedding-4B** (or `0.6B` / **BAAI/bge-m3**) on **HF TEI** |
| **Reranker** | **Cohere Rerank 3.5** (Bedrock) or self-hosted **Qwen3-Reranker-4B** / **bge-reranker-v2-m3** (TEI) | **Qwen3-Reranker-4B** (or `0.6B` / **bge-reranker-v2-m3**) on **HF TEI** |
| **Audit Trail & Governance** | BioFermentation AI PostgreSQL **Audit Trail** (prompts, tool calls, **AI Proposal**, **Domain Reviewer** decision) | Identical application-level **Audit Trail** inside customer DB |

---

## 2. Provider-Agnostic LLM Gateway Architectures

BioFermentation AI requires a single application interface that supports streaming chat (`createUIMessageStreamResponse` already used in `src/app/api/chat/route.ts`), multi-step tool calling (SQL/Telemetry queries, RAG search), schema-enforced **AI Proposal** JSON objects, per-tenant quota/budget tracking, and zero-code-change switching between Cloud APIs and local GPU clusters.

### Gateway & Serving Comparison

| Option | Layer & Runtime | License | Dual Cloud + On-Prem Fit | Routing, Budgets & Audit | Structured Output & Tool Calling | Key Trade-Offs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Vercel AI SDK Registry + `@ai-sdk/openai-compatible`** | App SDK (TypeScript in Next.js) | Apache 2.0 | **Essential app boundary** — abstracts providers via `createProviderRegistry` (`gw:reasoning`) | App-level telemetry hooks; no standalone multi-tenant proxy | Native `Output.object` + `tool()` multi-step; requires `supportsStructuredOutputs: true` | Must pair with a proxy gateway if multi-service (Next.js + Python ML workers) share keys, quotas, and fallbacks. |
| **LiteLLM Proxy** (`BerriAI/litellm`) | Standalone Gateway (Python/FastAPI + Postgres + Redis) | MIT core; Enterprise license for Audit Logs, SSO/SCIM, delegated RBAC | **Strong** — 100+ cloud providers + `hosted_vllm/` + `ollama/` behind unified `/v1/*` | Virtual keys, IP allowlists (`allowed_ips`), hard TPM/RPM & spend caps, budget-checked fallbacks | Full OpenAI `/v1/chat/completions`, `/v1/embeddings`, `/rerank`, tool calling & JSON Schema passthrough | Python runtime adds ms-level overhead under heavy concurrency; strict dependency pinning required; admin Audit Logs require paid Enterprise tier. |
| **Bifrost** (`maximhq/bifrost`) | Standalone Gateway (Single Go binary) | Apache 2.0 | **Strong** — supports OpenAI, Anthropic, Bedrock, Vertex AI, and custom OpenAI-compatible/vLLM backends | 4-tier budget controls, virtual keys, failover, semantic caching, native MCP gateway | OpenAI-compatible chat, embeddings, tools, structured outputs | Ultra-low overhead (~µs); smaller long-tail provider catalog than LiteLLM, though all BioFermentation AI targets are covered. |
| **Vercel AI Gateway** | Managed Cloud Edge Gateway | Proprietary SaaS | **Cloud-only** — cannot run inside air-gapped on-prem biotech labs | Unified key, observability, fallbacks on Vercel edge | First-class with Vercel AI SDK | Disqualified as the *sole* gateway because on-premise customers cannot route proprietary **Strain** or **Batch** data through Vercel's cloud edge. |
| **Envoy AI Gateway / Agent Router** | K8s Gateway (Go control plane + C++ Envoy data plane) | Apache 2.0 | **Enterprise K8s only** | Declarative CRDs, token-bucket rate limiting | Supports core cloud + local vLLM backends | High operational complexity (requires Kubernetes + Envoy Gateway); overkill for smaller single-server lab deployments. |
| **vLLM** (`vllm-project/vllm`) | GPU Inference Engine (Python/CUDA) | Apache 2.0 | **On-Premise serving standard** (OpenAI-compatible `/v1/*` + `/rerank`) | Serving engine, not a multi-cloud router | Native constrained decoding (`xgrammar`/`guidance`), `--enable-auto-tool-choice`, reasoning parsers | Production GPU standard (PagedAttention + continuous batching); pair *behind* LiteLLM/Bifrost or direct AI SDK in single-tenant on-prem. |
| **Ollama** (`ollama/ollama`) | Local Model Runner (`llama.cpp` / GGUF) | MIT | **Dev / Prototyping only** | Single-node runner; no multi-tenant governance | Model/template-dependent; less reliable under concurrent load | Queues requests and spikes P99 latency under multi-user traffic; lacks continuous batching and PagedAttention. |

### Architectural Takeaway

- **Use Vercel AI SDK (`createProviderRegistry` + `@ai-sdk/openai-compatible`) inside Next.js** so every route and agent only requests logical aliases (`bio:reasoning`, `bio:fast`, `bio:embed`) rather than vendor SDKs directly. Remember to set `supportsStructuredOutputs: true` on `createOpenAICompatible` and increase `stopWhen` step counts (e.g., `>= 3`) whenever combining tool calls with `Output.object` for **AI Proposal** generation.
- **Place a self-hosted Gateway (LiteLLM Proxy OSS or Bifrost) in front of all backends.** This enables both the Next.js app and any future Python fermentation ML/analytics services to call one OpenAI-compatible endpoint with centralized virtual keys, rate limits, spend tracking, and automatic provider failover.
- **Own the regulatory Audit Trail inside BioFermentation AI.** LiteLLM OSS logs request/spend rows to PostgreSQL, but LiteLLM's compliance Admin Audit Logs require a paid Enterprise license. BioFermentation AI's regulatory **Audit Trail** (linking exact **Batch** / **Telemetry** / **Lab Sample** snapshots, model ID + version, prompt/tool outputs, structured **AI Proposal**, and **Domain Reviewer** sign-off) must live in BioFermentation AI's own immutable application database regardless of gateway vendor.

**Primary Sources (Section 2):**
- Vercel AI SDK OpenAI-Compatible Provider: https://ai-sdk.dev/providers/openai-compatible-providers
- Vercel AI SDK Provider Registry: https://ai-sdk.dev/docs/reference/ai-sdk-core/provider-registry
- Vercel AI SDK Structured Data & `Output.object`: https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data
- Vercel AI SDK AI Gateway: https://ai-sdk.dev/providers/ai-sdk-providers/ai-gateway
- LiteLLM Proxy Quick Start, Virtual Keys, Fallbacks, Audit Logging, vLLM & Ollama routing: https://docs.litellm.ai/docs/proxy/quick_start, https://docs.litellm.ai/docs/proxy/virtual_keys, https://docs.litellm.ai/docs/proxy/audit_logging, https://docs.litellm.ai/docs/proxy/reliability, https://docs.litellm.ai/docs/providers/vllm, https://docs.litellm.ai/docs/providers/ollama, https://github.com/BerriAI/litellm
- Bifrost Gateway (Apache 2.0): https://github.com/maximhq/bifrost
- Envoy AI Gateway / Agent Router: https://github.com/envoyproxy/ai-gateway
- vLLM OpenAI-Compatible Server, Structured Outputs, Tool Calling, Reasoning Outputs: https://docs.vllm.ai/en/latest/serving/openai_compatible_server.html, https://docs.vllm.ai/en/latest/features/structured_outputs.html, https://docs.vllm.ai/en/latest/features/tool_calling.html, https://docs.vllm.ai/en/latest/features/reasoning_outputs.html
- Ollama: https://github.com/ollama/ollama

---

## 3. Vietnamese-Strong Cloud LLMs & Zero-Data-Retention (ZDR) Policies

For commercial biotech R&D in Vietnam, **data governance and retention policy matter as much as model quality**: proprietary **Strain** profiles, media formulations, and **Batch** failure root causes constitute core trade secrets. A critical finding from primary provider policies is that **almost all direct LLM APIs retain prompts and completions for 30+ days by default for abuse monitoring**, even on paid tiers, unless an enterprise ZDR exception is explicitly approved — whereas **Amazon Bedrock does not store or log prompts/completions by default**.

### Cloud Provider Privacy, ZDR & Regional Comparison

| Provider / Platform | Current Vietnamese-Capable Models | Default Training Policy | Default Prompt/Response Retention | True Zero Data Retention (ZDR) Mechanism | Vietnam / APAC Latency & Residency | Structured Outputs & Tool Calling |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Amazon Bedrock** (Hyperscaler) | **Claude Opus 5.5, Sonnet 5.5, Haiku 5.5** (1M ctx); **Cohere Embed v4 / Rerank 3.5** | **Never trained**; prompts never shared with Anthropic/Cohere | **Zero storage / zero logging by default** (invocation logging is opt-in to customer S3/CloudWatch) | **Default out of the box** + AWS KMS CMKs + AWS PrivateLink VPC isolation | **`ap-southeast-1` (Singapore)** — lowest latency from Vietnam (~25–45 ms RTT) | Native tool use & schema-validated JSON via Anthropic tool schemas / Bedrock Converse API |
| **Google Cloud Vertex AI** (Hyperscaler) | **Gemini 3.1 Pro, 3.8 Flash, 3.5 Flash-Lite** (1M–2M ctx); **Gemini 4** frontier tier | **Never trained** under Google Cloud DPA | **Up to 30 days** abuse-monitoring logging by default; transient RAM prefix cache up to 24h | Requires enterprise agreement / invoiced billing + project-level abuse-monitoring opt-out via GCP account team. **Warning:** Search/Maps Grounding forces mandatory 30-day retention and overrides ZDR. | **`asia-southeast1` (Singapore)** — must pin regional endpoint (`asia-southeast1-aiplatform.googleapis.com`), not `global` | Native constrained decoding JSON Schema (`response_mime_type` + `response_schema`) + strong tool calling |
| **Anthropic Direct API** | **Claude Opus 5.5** ($4/$20 MTok), **Sonnet 5.5** ($2/$10 MTok), **Haiku 5.5** ($0.10–$0.50/$0.50 MTok); 1M ctx | **Never trained** under Commercial Terms | **Up to 30 days** transient safety/abuse retention | Enterprise **Sales-approved ZDR** (verifiable under Console *Settings > Privacy Controls*). Safety classifier results & legal exceptions still apply. **Caveat:** Frontier "Covered Models" enforce mandatory 30-day retention unless Enterprise Frontier Safeguards apply. | US-centric direct API routing (higher latency from Vietnam than Singapore hyperscalers) | Industry-leading scientific/Vietnamese reasoning, tool use, and complex JSON schema adherence |
| **OpenAI Direct API** | **GPT-6.3 Astra** ($8/$40 MTok), **GPT-6.2 Sol** ($2 input), **GPT-6.1 Terra** ($1/$5), **GPT-6 Luna** ($0.10/$0.50), **o4-mini** (200K ctx) | **Never trained** (API default since Mar 2023) | **Up to 30 days** encrypted abuse-monitoring logs | Enterprise **Sales-approved ZDR** (not self-serve; enforces `store: false` on `/v1/chat/completions` & `/v1/responses`) or **ZDR with Private Safety Processing (PSP)** using customer-controlled storage/EKM. Stateful endpoints (Files, Assistants, Vector Stores) retain state separately. | US-centric direct API endpoints | Native grammar-constrained **Structured Outputs** (`json_schema`, strict mode) + parallel tool calling |
| **Azure OpenAI Service** (Microsoft Foundry) | OpenAI GPT & reasoning series | **Never trained** | **Up to 30 days** abuse-monitoring logs by default | **Limited Access** application (*Modified Abuse Monitoring* / ZDR) for EA/MCA enterprise customers; disables 30-day storage and human review | **`SoutheastAsia` (Singapore)** regional deployments | Same strict JSON Schema Structured Outputs & tool calling as OpenAI |
| **Google Gemini Developer API** (AI Studio) | Gemini 3 / 4 series | **Free tier IS used for training**; Paid tier is NOT used for training | Paid tier retains logs (30–55 days) for abuse monitoring | **Not available** — Google's own terms direct strict ZDR workloads to **Vertex AI** | Global routing (no regional pinning) | Native JSON Schema structured output; **do not use Free Tier for any customer biotech data** |

### Cloud LLM Selection Guidance for BioFermentation AI

1. **Primary Cloud SaaS Route — AWS Bedrock (`ap-southeast-1`, Singapore) + Claude Sonnet 5.5 (with Haiku 5.5 for high-volume tasks & Opus 5.5 for complex DoE / root-cause analysis):**
   - Solves the hardest procurement blocker on Day 1: **zero prompt/completion retention by default**, no data shared with third-party model labs, AWS KMS encryption, PrivateLink support, and Singapore regional residency right next to Vietnam.
   - Strongest Vietnamese technical fluency and multi-step tool calling for generating structured **AI Proposals** over **Telemetry** anomalies and **Lab Sample** trajectories.
2. **Secondary / Multimodal Long-Context Route — Google Cloud Vertex AI (`asia-southeast1`, Singapore) + Gemini 3.8 Flash / 3.1 Pro:**
   - Ideal fallback and high-volume document/PDF/chart ingestion tier (1M–2M token context window, native schema-constrained decoding, economical Flash pricing).
   - **Mandatory guardrails:** Pin the `asia-southeast1` regional endpoint, secure enterprise abuse-monitoring opt-out before processing proprietary tenant IP, and **prohibit** enabling Google Search/Maps Grounding or persistent File APIs on ZDR tenants.
3. **OpenAI / Azure OpenAI (`SoutheastAsia`)** remains a strong alternative if a biotech enterprise customer already has an Azure Enterprise Agreement with approved *Modified Abuse Monitoring* (ZDR) and prefers OpenAI's strict `json_schema` mode.

**Primary Sources (Section 3):**
- Amazon Bedrock Data Protection & Pricing: https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html, https://aws.amazon.com/bedrock/pricing/
- Google Cloud Vertex AI Data Governance & Regional Locations: https://cloud.google.com/vertex-ai/generative-ai/docs/data-governance, https://cloud.google.com/vertex-ai/generative-ai/docs/learn/locations
- Google Gemini Developer API Terms & Structured Output: https://ai.google.dev/gemini-api/terms, https://ai.google.dev/gemini-api/docs/structured-output
- Anthropic Privacy Center (ZDR), Trust Center, Legal & Models: https://support.anthropic.com/en/collections/4094331-data-handling-retention, https://trust.anthropic.com/, https://claude.com/legal, https://docs.anthropic.com/en/docs/about-claude/models/overview
- OpenAI Data Controls (ZDR & PSP), Enterprise Privacy, Models & Structured Outputs: https://platform.openai.com/docs/guides/your-data, https://openai.com/enterprise-privacy/, https://platform.openai.com/docs/models, https://platform.openai.com/docs/guides/structured-outputs
- Azure OpenAI Data, Privacy, and Security (Modified Abuse Monitoring): https://learn.microsoft.com/en-us/legal/cognitive-services/openai/data-privacy

---

## 4. Self-Hosted Open-Weights Vietnamese-Capable LLMs & Hardware/VRAM Sizing

For air-gapped or private-cloud Vietnamese biotech customers, the self-hosted LLM must simultaneously deliver:
1. **High Vietnamese + English scientific bilingual fluency** (bioprocess SOPs, microbial taxonomy, kinetic equations, and Vietnamese engineering prose).
2. **Permissive commercial licensing** (ideally Apache 2.0 / MIT, avoiding non-commercial or restrictive custom licenses).
3. **Reliable tool calling & JSON Schema structured outputs** under **vLLM** so the identical **AI Proposal** pipeline works identically to Cloud SaaS.
4. **Long context (`>= 32K–256K`)** to ingest full **Batch** reports, multi-page SOPs, and retrieved RAG chunks.

### Open-Weights Vietnamese-Capable LLM Comparison

| Model Family & ID | Active / Total Params | License | Official Vietnamese Support | Native Context | Vision / Multimodal | Tool Calling & Reasoning (vLLM) | Assessment for BioFermentation AI |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`Qwen/Qwen3.5-35B-A3B`** (`-FP8`) | **3B active / 36B total** (MoE, hybrid Gated DeltaNet) | **Apache 2.0** | **Yes** (200+ languages & dialects) | **256K** (262,144) | **Yes** (native VLM) | Native (`--tool-call-parser qwen3_coder`, `--reasoning-parser qwen3`, vLLM `>= 0.17.0`) | **Top On-Premise Choice (Speed + Quality):** High throughput from 3B active MoE params, 256K context, native vision for reading **Lab Sample** PDFs/charts, Apache 2.0. |
| **`Qwen/Qwen3.5-27B`** (`-FP8`) | **28B dense** | **Apache 2.0** | **Yes** (200+ languages & dialects) | **256K** (262,144) | **Yes** (native VLM) | Native (`qwen3_coder`, `qwen3` reasoning parser) | **Top Dense Single-GPU Choice:** Fits on a single 48GB–80GB GPU in FP8; strong scientific reasoning & native VLM for single-GPU biotech servers. |
| **`Qwen/Qwen3.5-9B`** | **~10B dense** | **Apache 2.0** | **Yes** (200+ languages) | **256K** | **Yes** (native VLM) | Native (`qwen3_coder`, `qwen3`) | **Entry / Edge Lab Choice:** Runs on a single 24GB GPU (RTX 4090/L4) with ample KV cache for small R&D labs. |
| **`Qwen/Qwen3.5-122B-A10B`** (`-FP8`) | **10B active / 125B total** (MoE) | **Apache 2.0** | **Yes** (200+ languages) | **256K** | **Yes** (native VLM) | Native (`qwen3_coder`, `qwen3`) | **Flagship On-Premise Choice:** Near-frontier scientific reasoning & DoE synthesis on 2× 80GB (H100/A100) or 1× H200 (141GB) in FP8. |
| **`Qwen/Qwen3-32B`** / **`Qwen3-30B-A3B`** / **`Qwen3-14B`** | 32B dense / 3B-30B MoE / 14B dense | **Apache 2.0** | **Yes** (100+ languages) | 32K native (128K YaRN) | Text-only | Mature vLLM support (`qwen3` reasoning + XML tool parser) | **Proven Fallback Generation:** Use if customer infrastructure is locked to older vLLM (`< 0.17.0`) without Gated DeltaNet support. |
| **`Qwen/Qwen2.5-32B-Instruct`** / **`72B-Instruct`** | 32B / 72B dense | **Apache 2.0** (32B); **Qwen Research License** (72B) | Yes (29+ languages incl. Vi) | 128K | Text-only | Mature vLLM Hermes/Qwen tool parser | Superseded by Qwen3 / Qwen3.5; note 72B uses custom Qwen license rather than Apache 2.0. |
| **`sail/Sailor2-20B-Chat`** | 20B dense (Qwen2.5 base) | **Apache 2.0** | **Yes** (14 SEA languages + En/Zh) | 32K | Text-only | Qwen2.5-derived chat template; less battle-tested for complex agentic tool schemas | Strong regional Vietnamese prose, but lacks Qwen3/3.5 thinking mode, vision, and 256K context. |
| **`google/gemma-3-27b-it`** | 27B dense | **Gemma Terms of Use** (gated, custom) | **Yes** (140+ languages) | 128K | **Yes** (vision) | Weaker native tool-calling ecosystem than Qwen3/3.5 | Good multimodal/Vietnamese quality, but custom Gemma license & weaker agentic tool calling make Qwen3.5-27B preferable. |
| **`meta-llama/Llama-4-Scout-17B-16E-Instruct`** | 17B active / 109B total (MoE) | **Llama 4 Community License** (custom) | **Yes** (officially 12 languages incl. Vi) | Up to 10M | **Yes** (multimodal) | Native tool calling | Official Vietnamese support added in Llama 4, but 109B total weights require multi-GPU / H200 VRAM (~110GB+ FP8, ~55–65GB INT4) and custom Meta license. |
| **`meta-llama/Llama-3.3-70B-Instruct`** | 70B dense | **Llama 3.3 Community License** | **Not officially supported** (8 languages; Vi excluded) | 128K | Text-only | Mature tool calling | **Not recommended** for Vietnamese biotech — Vietnamese is outside official language scope and 70B dense is heavy to serve. |
| **`SeaLLMs/SeaLLMs-v3-7B-Chat`** | 7B dense | **SeaLLMs Terms of Use** (custom) | Yes (SEA-tuned tokenizer) | **8K** | Text-only | Limited complex tool calling | **Outdated for BioFermentation AI** — 8K context cannot hold long **Batch** reports/SOPs; custom license. |
| **`Viet-Mistral/Vistral-7B-Chat`** | 7B dense (Mistral 7B base) | **AFL-3.0** (gated) | Yes (Vietnamese continual pre-training) | 32K | Text-only | Weak structured tool calling | **Legacy** — 7B Mistral-era architecture lags far behind Qwen3/3.5 on scientific reasoning and strict JSON tool calls. |

### On-Premise GPU & VRAM Sizing Guide (vLLM Production Serving)

VRAM budget = **Model Weights** + **KV Cache** (scales with `--max-model-len` and concurrent users; mitigated by PagedAttention + `--kv-cache-dtype fp8` + Automatic Prefix Caching) + **CUDA/Activation Overhead** (~2–4 GB) + **Co-located Embedding/Reranker TEI container** (~2–10 GB if sharing GPU, or isolated on a small dedicated GPU/CPU).

| Deployment Tier | Target Lab Profile | Recommended LLM (vLLM) | Quantization & Context Cap | Embedding + Reranker (TEI) | Minimum GPU Hardware | Est. Model Weights VRAM | Headroom for KV Cache & Concurrency |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Tier 1: Entry / Pilot Lab** | 5–15 researchers, low concurrency | `Qwen/Qwen3.5-9B` (or `Qwen/Qwen3-14B` AWQ INT4) | FP8 / BF16 (`9B`) or AWQ INT4 (`14B`), `max-model-len: 32K–64K` | `BAAI/bge-m3` + `bge-reranker-v2-m3` (~2.3 GB FP16 combined) | **1× 24 GB GPU** (RTX 4090 / L4) or **1× 32 GB** (RTX 5090) | ~10–18 GB (`9B` FP8/BF16) | 6–14 GB (supports ~4–10 concurrent streams; put TEI on CPU or second small GPU if on 24 GB) |
| **Tier 2: Standard Commercial R&D** *(Recommended Baseline)* | 15–60 researchers, full SOP + **Batch** RAG + vision | **`Qwen/Qwen3.5-27B-FP8`** | FP8 weights + `--kv-cache-dtype fp8`, `max-model-len: 64K–128K` | `Qwen3-Embedding-0.6B` + `Qwen3-Reranker-0.6B` (~2.5 GB) or `4B` pair on dedicated L4 | **1× 48 GB GPU** (NVIDIA L40S / RTX 6000 Ada) or **1× 80 GB** (A100 / H100) | ~28 GB | ~16 GB on L40S (48 GB) / ~48 GB on H100 (80 GB) — high concurrency & long **Batch** context |
| **Tier 3: High-Throughput Biotech Site** | 50–150+ users, heavy concurrent tool-calling & 256K context | **`Qwen/Qwen3.5-35B-A3B-FP8`** (MoE, 3B active) | FP8 weights + `--kv-cache-dtype fp8`, `max-model-len: 128K–256K` | `Qwen3-Embedding-4B` + `Qwen3-Reranker-4B` (~16 GB FP16 on dedicated L4 24 GB) | **1× 80 GB GPU** (H100 / A100) for LLM + **1× 24 GB** (L4) for TEI | ~36 GB (LLM) + ~16 GB (TEI) | ~40 GB KV cache on H100; ultra-fast tokens/sec due to only 3B active params per token |
| **Tier 4: Flagship Enterprise / Multi-Site On-Prem** | Largest R&D orgs needing near-frontier reasoning on-prem | **`Qwen/Qwen3.5-122B-A10B-FP8`** | FP8 weights (`tensor-parallel-size: 2`), `max-model-len: 128K–256K` | `Qwen3-Embedding-8B` + `Qwen3-Reranker-8B` on dedicated 48 GB L40S | **2× 80 GB GPUs** (H100/A100) or **1× 141 GB** (H200) + dedicated TEI GPU | ~125 GB (LLM) | ~30 GB KV cache on 2× 80 GB (better on 2× H200 / 4× L40S for heavy multi-user load) |

> **Important vLLM + Structured Output Note:** When serving Qwen3 / Qwen3.5 with `--reasoning-parser qwen3`, pass `--structured-outputs-config.enable_in_reasoning=True` if combining chain-of-thought reasoning with strict JSON Schema `response_format` for **AI Proposals**; otherwise vLLM may reject or bypass schema constraints during reasoning mode.

**Primary Sources (Section 4):**
- Qwen3.5 Model Family & Hugging Face Cards: https://huggingface.co/Qwen/Qwen3.5-35B-A3B, https://huggingface.co/Qwen/Qwen3.5-27B, https://huggingface.co/Qwen/Qwen3.5-9B, https://huggingface.co/Qwen/Qwen3.5-122B-A10B
- Qwen3 Model Family: https://huggingface.co/Qwen/Qwen3-32B, https://huggingface.co/Qwen/Qwen3-30B-A3B, https://huggingface.co/Qwen/Qwen3-14B, https://huggingface.co/Qwen/Qwen3-8B
- Qwen2.5 Model Cards (License distinction): https://huggingface.co/Qwen/Qwen2.5-32B-Instruct, https://huggingface.co/Qwen/Qwen2.5-72B-Instruct
- Sailor2-20B-Chat: https://huggingface.co/sail/Sailor2-20B-Chat
- SeaLLMs-v3-7B-Chat: https://huggingface.co/SeaLLMs/SeaLLMs-v3-7B-Chat
- Vistral-7B-Chat: https://huggingface.co/Viet-Mistral/Vistral-7B-Chat
- Gemma 3 27B IT: https://huggingface.co/google/gemma-3-27b-it
- Llama 4 Scout & Llama 3.3 70B: https://huggingface.co/meta-llama/Llama-4-Scout-17B-16E-Instruct, https://huggingface.co/meta-llama/Llama-3.3-70B-Instruct
- vLLM Reasoning & Structured Output Config: https://docs.vllm.ai/en/latest/features/reasoning_outputs.html, https://docs.vllm.ai/en/latest/features/structured_outputs.html

---

## 5. Multilingual / Vietnamese Embeddings & Rerankers for Biotech RAG

Fermentation RAG in Vietnam is **inherently bilingual and domain-dense**: a researcher queries in Vietnamese (*"Tối ưu tốc độ khuấy và oxy hòa tan cho chủng Bacillus subtilis sản xuất protease ở giai đoạn log"*) while the knowledge corpus mixes **Vietnamese SOPs, bilingual Batch deviation reports, and English peer-reviewed papers** containing exact chemical formulas, **Strain** codes (`BS-204-A`), and equipment IDs.

This creates three hard requirements:
1. **Strong Vietnamese + English cross-lingual alignment** (pure Vietnamese monolingual encoders fail on English papers and mixed scientific nomenclature).
2. **Long chunk context (`>= 8K` tokens)** to embed multi-paragraph SOP procedures and **Batch** summary tables without losing context.
3. **Hybrid lexical + semantic retrieval + cross-encoder reranking**, because exact **Strain** codes, reagent catalog codes, and **Batch** IDs require exact lexical matching alongside semantic similarity.

### Embedding & Reranker Comparison Matrix

| Model | Role | Deployment | License / Commercial Use | Params / Dimensions | Max Context | Vietnamese & Cross-Lingual Biotech Fit | Notes & Caveats |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`Qwen/Qwen3-Embedding-8B` / `4B` / `0.6B`** | Dense Embedding (instruction-aware) | Self-hosted (TEI / vLLM) | **Apache 2.0** (Commercial OK) | 0.6B / 4B / 8B; flexible MRL dims (e.g., 1024–4096) | **32,768** | **SOTA MTEB Multilingual** (100+ langs incl. Vi + En cross-lingual + code/tables) | `4B` hits the best accuracy/VRAM sweet spot (~8 GB FP16); `0.6B` fits tiny GPUs (~1.2 GB). Pair with PG BM25/FTS for lexical **Strain**/**Batch** code matching. |
| **`Qwen/Qwen3-Reranker-8B` / `4B` / `0.6B`** | Reranker | Self-hosted (TEI / vLLM) | **Apache 2.0** (Commercial OK) | 0.6B / 4B / 8B | **32,768** | **SOTA Multilingual Reranking** with custom task instructions | Directly complements Qwen3-Embedding for high-precision SOP/paper evidence selection prior to **AI Proposal** drafting. |
| **`BAAI/bge-m3`** | **Dense + Sparse + Multi-vector** Embedding | Self-hosted (TEI / vLLM / FlagEmbedding) | **MIT** (Commercial OK) | ~568M; 1,024 dense dim + lexical sparse weights | **8,192** | **Excellent** (100+ langs incl. Vi); built-in sparse weights capture exact **Strain** codes & chemical formulas | Ultra-lightweight (~1.1 GB FP16); battle-tested in Vietnamese RAG systems; ideal when GPU memory is tight or single-model hybrid retrieval is desired. |
| **`BAAI/bge-reranker-v2-m3`** | Cross-Encoder Reranker | Self-hosted (TEI / vLLM) | **Apache 2.0** (Commercial OK) | ~568M | **8,192** | **Very Strong** multilingual Vi+En reranking | Lightweight (~1.1 GB FP16); widely used paired with `bge-m3` or Qwen3-Embedding; also has Vietnamese fine-tunes in the community. |
| **Cohere `embed-v4.0` / `embed-multilingual-v3.0`** | Multimodal / Multilingual Embedding | **AWS Bedrock (`ap-southeast-1`)** or Cohere Model Vault | Commercial Managed API | Managed (1024+ dims); `v4` supports text + PDF/images | **128K** (`v4`) / 512 (`v3`) | **Strong** (100+ langs incl. Vi); `v4` embeds charts & mixed SOP PDFs natively | ~$0.12 / 1M input tokens on Bedrock with default zero prompt storage; avoids self-hosting GPUs in Cloud SaaS. |
| **Cohere `rerank-v3.5`** | Managed Reranker | **AWS Bedrock (`ap-southeast-1`)** or Cohere API | Commercial Managed API | Managed | 4K (up to 100 chunks/query) | **Strong** (100+ langs incl. Vi) | $2.00 per 1,000 queries on Bedrock (default zero storage); drop-in managed reranker for Cloud SaaS. |
| **OpenAI `text-embedding-3-large`** | Dense Embedding | OpenAI API / Azure OpenAI | Commercial Managed API | Up to 3,072 dims (MRL configurable e.g., 1024) | 8,192 | Good multilingual, but weaker on Vietnamese scientific retrieval than `Qwen3-Embedding` / `bge-m3` and has no native reranker | $0.13 / 1M tokens; requires ZDR approval on OpenAI/Azure; cannot be self-hosted on-premise. |
| **`jinaai/jina-embeddings-v3`** & **`jina-reranker-v2-base-multilingual`** | Embedding & Reranker | Hugging Face weights vs. Jina Commercial API | **CC-BY-NC-4.0 (NON-COMMERCIAL)** on HF weights | 570M / 278M | 8,192 / 1,024 | Strong multilingual | **DO NOT SELF-HOST FOR COMMERCIAL PRODUCT.** Self-hosting HF weights violates CC-BY-NC-4.0; commercial use requires paid Jina API/Marketplace license. |
| **`bkai-foundation-models/vietnamese-bi-encoder`** | Monolingual Vi Bi-Encoder | Self-hosted | **Apache 2.0** | ~135M (PhoBERT-v2 base); 768 dims | **256 tokens** | Strong on pure Vietnamese short text; **poor for bilingual Vi+En biotech SOPs/papers** | Requires Vietnamese word segmentation (`pyvi`/`underthesea`) and truncates at 256 tokens — unsuitable for long SOPs or English scientific literature. |

### Embedding & Reranker Serving Runtime: HF TEI vs. vLLM Pooling

- **Recommended: Hugging Face Text Embeddings Inference (TEI)** (`ghcr.io/huggingface/text-embeddings-inference`) — purpose-built Rust/CUDA runtime with token-based dynamic batching and FlashAttention, zero generative KV-cache overhead, and native `/embed` + `/rerank` endpoints supporting both `Qwen3-Embedding` and `BAAI/bge-m3` / `bge-reranker-v2-m3`.
- **Alternative: vLLM Pooling (`--task embed` / `--task score`)** — viable if an on-premise lab strictly wants a single container engine (`vLLM`) across LLMs, embeddings, and rerankers, accepting slightly lower embedding throughput than dedicated TEI.
- **Cross-Deployment Index Portability Note:** Embedding spaces are **not interchangeable** across models (re-indexing is required if switching between Cohere Embed v4 and Qwen3-Embedding). If BioFermentation AI wants **identical RAG evaluation metrics and zero re-indexing friction** between Cloud SaaS and On-Premise migrations, consider running **`Qwen3-Embedding-4B` + `Qwen3-Reranker-4B`** (or **`BAAI/bge-m3` + `bge-reranker-v2-m3`**) on TEI in *both* environments, OR strictly isolating vector indexes per deployment tier.

**Primary Sources (Section 5):**
- Qwen3-Embedding & Qwen3-Reranker: https://huggingface.co/Qwen/Qwen3-Embedding-8B, https://huggingface.co/Qwen/Qwen3-Embedding-4B, https://huggingface.co/Qwen/Qwen3-Embedding-0.6B, https://huggingface.co/Qwen/Qwen3-Reranker-4B
- BAAI BGE-M3 & BGE-Reranker-v2-M3: https://huggingface.co/BAAI/bge-m3, https://huggingface.co/BAAI/bge-reranker-v2-m3
- Jina v3 / v2 Non-Commercial License: https://huggingface.co/jinaai/jina-embeddings-v3, https://huggingface.co/jinaai/jina-reranker-v2-base-multilingual
- BKAI Vietnamese Bi-Encoder: https://huggingface.co/bkai-foundation-models/vietnamese-bi-encoder
- Cohere Models, Bedrock Pricing & Data Policy: https://docs.cohere.com/docs/models, https://docs.cohere.com/docs/data-usage-policy, https://aws.amazon.com/bedrock/pricing/
- OpenAI Embeddings: https://platform.openai.com/docs/guides/embeddings
- Hugging Face TEI & vLLM Pooling: https://github.com/huggingface/text-embeddings-inference, https://docs.vllm.ai/en/latest/models/pooling_models.html

---

## 6. Reference Architecture Blueprint (Cloud SaaS & On-Premise Parity)

```mermaid
flowchart TD
    UI["Next.js App & Vercel AI SDK UI (Domain Reviewer Workspace)"]
    API["Next.js API Routes / Agent Orchestrator (createProviderRegistry + @ai-sdk/openai-compatible)"]
    AUDIT[("BioFermentation AI PostgreSQL (Immutable Audit Trail, AI Proposals, Batch/Telemetry/Lab Sample Links)")]
    GW["Self-Hosted Model Gateway (LiteLLM Proxy MIT or Bifrost Apache 2.0)"]

    UI --> API
    API --> AUDIT
    API --> GW

    subgraph CLOUD ["Cloud SaaS Mode (APAC / ZDR)"]
        BR["AWS Bedrock ap-southeast-1 (Claude 5.5 + Cohere Embed v4 / Rerank 3.5, Default Zero Storage)"]
        VX["Google Vertex AI asia-southeast1 (Gemini 3.8 Flash / 3.1 Pro, ZDR Opt-Out, Grounding Off)"]
    end

    subgraph ONPREM ["Private Cloud / On-Premise Mode (Air-Gapped)"]
        VLLM["vLLM OpenAI-Compatible Server (Qwen3.5-35B-A3B-FP8 or Qwen3.5-27B-FP8, Apache 2.0)"]
        TEI["Hugging Face TEI Server (Qwen3-Embedding-4B / BGE-M3 + Qwen3-Reranker-4B / bge-reranker-v2-m3)"]
    end

    GW -. "Cloud SaaS Config" .-> BR
    GW -. "Cloud Fallback / Long-Ctx" .-> VX
    GW -. "On-Prem Config" .-> VLLM
    GW -. "On-Prem RAG Config" .-> TEI
```

### Key Implementation Patterns

1. **Next.js Vercel AI SDK Registry Wiring (Environment-Agnostic):**
   - Point `@ai-sdk/openai-compatible`'s `createOpenAICompatible({ baseURL: process.env.MODEL_GATEWAY_URL, apiKey: process.env.MODEL_GATEWAY_KEY, supportsStructuredOutputs: true })` at the local gateway.
   - Register logical model roles (`bio:reasoning`, `bio:fast`, `bio:vision`) via `createProviderRegistry` so **AI Proposal** schemas, SQL/Telemetry tool definitions, and **Domain Reviewer** workflows never branch on cloud vs. on-premise.
2. **On-Premise Production `vllm serve` Reference (Single 80 GB GPU or 48 GB L40S):**
   ```bash
   vllm serve Qwen/Qwen3.5-27B-FP8 \
     --port 8000 \
     --tensor-parallel-size 1 \
     --max-model-len 131072 \
     --gpu-memory-utilization 0.90 \
     --kv-cache-dtype fp8 \
     --enable-auto-tool-choice \
     --tool-call-parser qwen3_coder \
     --reasoning-parser qwen3 \
     --structured-outputs-config.enable_in_reasoning=True
   ```
   *(Swap model ID to `Qwen/Qwen3.5-35B-A3B-FP8` on an 80 GB H100/A100 for higher multi-user throughput, or `Qwen/Qwen3.5-9B` on a 24 GB GPU.)*
3. **On-Premise `TEI` Reference (Embeddings & Reranker):**
   ```bash
   # Embedding service (or substitute BAAI/bge-m3)
   docker run --gpus all --shm-size 1g -p 8081:80 \
     -v $PWD/data:/data ghcr.io/huggingface/text-embeddings-inference:cuda-latest \
     --model-id Qwen/Qwen3-Embedding-4B

   # Reranker service (or substitute BAAI/bge-reranker-v2-m3)
   docker run --gpus all --shm-size 1g -p 8082:80 \
     -v $PWD/data:/data ghcr.io/huggingface/text-embeddings-inference:cuda-latest \
     --model-id Qwen/Qwen3-Reranker-4B
   ```

---

## 7. Open Risks & Validation Before Implementation (#10)

1. **Domain-Specific Vietnamese Fermentation Evaluation Harness:** Before locking default models in Architecture ADR (#10), build a 30–50 prompt Vietnamese + bilingual fermentation eval set covering: (a) **Batch** deviation root-cause analysis from **Telemetry** + **Lab Sample** JSON, (b) strict Zod schema adherence for **AI Proposals** under both Bedrock Claude and vLLM Qwen3.5 reasoning mode, and (c) Vietnamese/English hybrid retrieval recall over sample SOPs with exact **Strain** codes.
2. **Gateway Operational Hardening:** If adopting **LiteLLM Proxy**, pin exact container digests/PyPI versions and isolate egress strictly to approved endpoints (Bedrock VPC endpoint / Vertex AI `asia-southeast1` / local vLLM). Evaluate **Bifrost** in load testing if sub-millisecond proxy overhead or native MCP gateway support becomes a priority.
3. **Contractual ZDR Checklist for Cloud SaaS:**
   - **AWS Bedrock (`ap-southeast-1`):** Confirm Model Invocation Logging is disabled (or routed exclusively to encrypted tenant-isolated S3) and enable AWS PrivateLink.
   - **Vertex AI (`asia-southeast1`):** Obtain written abuse-monitoring opt-out on the GCP billing organization before routing tenant proprietary data, and disable Search/Maps Grounding at the IAM/config level.
   - **Direct OpenAI / Anthropic APIs:** Do not route production biotech tenant data until written ZDR approval is confirmed in the respective organization console.
