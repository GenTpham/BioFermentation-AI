---
status: accepted
---

# Unified PostgreSQL + TimescaleDB + pgvector/pgvectorscale Storage Stack with Hybrid Telemetry Isolation

We standardize MVP through Phase 2 on a single stateful database engine—**PostgreSQL 16/17** with **TimescaleDB Community Edition**, `timescaledb_toolkit`, `pgvector`, and `pgvectorscale`—paired with S3-compatible object storage (**AWS S3 `ap-southeast-1`** for Cloud SaaS; **MinIO** for On-Premise), hosted on **Tiger Cloud (`ap-southeast-1`)** for MVP Cloud SaaS and `timescale/timescaledb-ha` (Docker Compose / CloudNativePG) for On-Premise and Private Cloud. Because TimescaleDB continuous aggregates and compression toggles are incompatible with PostgreSQL Row-Level Security on hypertables, we enforce `FORCE ROW LEVEL SECURITY` on all relational, RAG, and `Audit Trail` tables while isolating `Telemetry` hypertables via `SECURITY DEFINER` `Organization`-scoped SQL functions/views (with an optional schema-per-`Organization` mode for dedicated enterprise or On-Premise installs).

## Considered Options

- **Polyglot persistence from Day 1 (PostgreSQL + InfluxDB 3 Core + Milvus):** Splits relational, time-series, and vector workloads across three stateful engines, but InfluxDB 3 Core enforces a default ~72-hour query file cap without paid per-core Enterprise licenses, Milvus adds heavy etcd/WAL orchestration for single-node On-Premise labs, and cross-store permissions create RAG/data sync drift for a 6–9 person team.
- **Amazon RDS / Aurora PostgreSQL + standalone vector store:** Familiar managed cloud hosting, but Amazon RDS/Aurora does not support TimescaleDB, forcing loss of columnar compression, `time_bucket_gapfill()`, and `lttb()` downsampling or breaking Cloud ↔ On-Premise parity.
- **Native RLS on `Telemetry` hypertables without continuous aggregates:** Avoids `SECURITY DEFINER` wrappers, but sacrifices TimescaleDB continuous aggregates and complicates automated columnstore compression policies.
- **Unified PostgreSQL + TimescaleDB Community + `pgvector`/`pgvectorscale` + S3/MinIO with hybrid isolation (chosen):** Gives ACID consistency across `Experiment`, `Batch`, `Telemetry`, `Lab Sample`, RAG embeddings, and `Audit Trail` in one engine with identical Cloud and On-Premise semantics, while keeping ClickHouse and Qdrant as clean Phase 3–4 escape hatches behind repository interfaces if scale exceeds >10k `Telemetry` writes/sec or ~50M vectors.

## Consequences

- Application code must never query `Telemetry` hypertables directly with raw table scans under `bio_app`; all `Telemetry` reads and downsampling queries must flow through `SECURITY DEFINER` tenant-scoped functions/views that validate `current_setting('app.organization_id', true)`.
- Cloud SaaS MVP relies on Tiger Cloud (`ap-southeast-1`) peered privately with AWS ECS Fargate rather than AWS RDS, and enterprise Private Cloud / On-Premise deployments standardize on the `timescale/timescaledb-ha` image to guarantee TimescaleDB TSL feature parity.
- All large binary payloads—raw `Ingestion Job` files (up to 50 MB), immutable AI provenance snapshots (`ADR-0002`), uploaded SOP PDFs, and exported PDF/DOCX reports—live in S3/MinIO via presigned URLs rather than PostgreSQL bytea/JSONB columns.
