---
status: accepted
---

# Two-Runtime Architecture (FastAPI Core & Scientific Backend + Next.js Web & AI Streaming BFF) with Transactional PostgreSQL Queue

We split the system across two runtimes in a single monorepo: a **modular Python `FastAPI` monolith** (`services/api`, deployed from one OCI image in `api`, `worker-io`, and `worker-ml` process modes) as the sole owner of PostgreSQL/TimescaleDB, Alembic migrations, identity/sessions, RBAC/RLS, hash-chained `Audit Trail` writes, `Ingestion Job` parsing, ML/analytics, RAG indexing/retrieval, and PDF/DOCX rendering; and this **Next.js 16 web application** (`apps/web`) acting as a strictly DB-free, S3-free same-origin BFF for the 7 UI modules and native Vercel AI SDK (`ai` v7 + `AI Elements`) streaming orchestration. Background jobs run on a **PostgreSQL-backed transactional queue (`Procrastinate` / `SKIP LOCKED`)** with `LISTEN/NOTIFY` SSE progress updates, and all Cloud (`AWS Bedrock ap-southeast-1`) and On-Premise (`vLLM` + `HF TEI`) model calls route through a self-hosted **LiteLLM Proxy (MIT OSS)**.

## Considered Options

- **Next.js full-stack core + Python scientific-only microservice:** Keeps CRUD and `AI Proposal` workflow in TypeScript, but forces both TypeScript and Python to maintain direct PostgreSQL connections, dual `Organization`/`Lab` RLS session plumbing, and duplicated SHA-256 `Audit Trail` hash-chaining logic across two languages.
- **Three-service split (Next.js BFF + Node/Go Core API + Python ML service):** Clear domain separation at large team scale, but excessive deployment, contract, and On-Premise container overhead for a 6–9 person team.
- **Valkey + Celery/Dramatiq or Temporal for MVP background jobs:** Mature distributed task ecosystems, but add an extra stateful broker to operate on single-node On-Premise lab installs and forfeit atomic single-transaction enqueueing alongside `Ingestion Job` and `Audit Trail` writes.
- **Unified FastAPI backend + Next.js Web & AI Streaming BFF + `Procrastinate` + `LiteLLM Proxy` (chosen):** Consolidates every database, RBAC, RLS, and `Audit Trail` invariant inside one Python runtime while keeping Vercel AI SDK native in Next.js, exposes a single versioned OpenAPI 3.1 REST API (`/api/v1`) for both the BFF and Phase 2–3 Edge Gateways/LIMS connectors, and deploys identically across AWS ECS Fargate (`ap-southeast-1`), On-Premise Docker Compose, and Enterprise Helm charts.

## Consequences

- Next.js holds zero PostgreSQL or S3/MinIO credentials; browser requests flow over same-origin `HttpOnly` session cookies through Next.js to FastAPI, large `Ingestion Job` files upload directly to S3/MinIO via FastAPI-minted presigned URLs, and completed AI turns persist provenance blobs and `AI Proposal` records via FastAPI's internal endpoint (`POST /internal/v1/ai-executions`).
- Concurrent `api`, `worker-io`, and `worker-ml` processes serialize per-`Organization` `Audit Trail` hash-chain appends via `SELECT ... FOR UPDATE` on `audit_chain_heads (organization_id)` so hash chains never fork under concurrency.
- Runtime PostgreSQL connections use a least-privilege `bio_app` role (`INSERT`/`SELECT` only on `audit_events`, subject to `FORCE RLS`), strictly separated from the `bio_migrator` Alembic migration role.
- If multi-replica Cloud SaaS caching or distributed rate limiting later outgrows PostgreSQL, an ephemeral `Valkey` container can be added without altering the transactional job contract.
