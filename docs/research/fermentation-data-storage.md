# Research Report: Time-Series & Fermentation Data Storage Stack

- **Issue:** [GenTpham/BioFermentation-AI#3](https://github.com/GenTpham/BioFermentation-AI/issues/3)
- **Parent Map:** [GenTpham/BioFermentation-AI#2](https://github.com/GenTpham/BioFermentation-AI/issues/2)
- **Research Question:** What are the concrete trade-offs (schema modeling, time-series aggregation/downsampling, vector search for RAG, multi-tenant isolation, on-premise packaging, licensing, and operational footprint for a 6–9 person team) between a **unified PostgreSQL stack** (PostgreSQL + TimescaleDB + `pgvector`/`pgvectorscale`) versus a **polyglot stack** (PostgreSQL + InfluxDB/ClickHouse + Qdrant/Milvus) for BioFermentation AI?

---

## Executive Summary & Recommendation

**Recommendation:** Adopt a **Unified PostgreSQL Stack** (`PostgreSQL 16/17 + TimescaleDB Community Edition + pgvector + pgvectorscale`) for **MVP through Phase 2**, packaged identically for Multi-Tenant Cloud SaaS and containerized On-Premise / Private Cloud deployments (via `timescale/timescaledb-ha` / CloudNativePG). Defer polyglot offloading (**ClickHouse** for fleet-scale OLAP/telemetry analytics and/or **Qdrant** for large-scale multi-tenant hybrid RAG) strictly to **Phase 3–4** when concrete workload triggers are breached.

### Why Unified PostgreSQL Wins for MVP–Phase 2
1. **Operational Footprint for a 6–9 Person Team:** One stateful database engine, one connection pool, one point-in-time recovery (PITR) backup pipeline, one observability stack, and a single container/Helm dependency to ship into customer On-Premise environments.
2. **Workload Fit:** Fermentation R&D produces moderate-frequency **Telemetry** (typically 0.1–1 Hz per bioreactor, ~120k–600k rows per 7-day **Batch**), low-volume irregular **Lab Samples** (~15–150 rows per **Batch**), strict relational hierarchies (**Strain** → **Target Product** → **Experiment** → **Batch**), an immutable ACID **Audit Trail**, and moderate RAG corpora (tens of thousands to low millions of chunks). A single PostgreSQL + TimescaleDB + `pgvector` node handles this with orders of magnitude of headroom.
3. **Zero Sync Drift for Governance & RAG:** Linking **AI Proposals**, **Domain Reviewer** decisions, **Audit Trail** provenance, and RAG document permissions in one ACID transaction eliminates dual-write inconsistency and permission-leak bugs between PostgreSQL and an external vector store.
4. **Disqualifiers in Polyglot Candidates:**
   - **InfluxDB 3 Core** lacks a background compactor and enforces a default 432-file (~72-hour) query fence; fermentation **Batches** routinely last 3–14+ days and **Experiment** comparisons span months, forcing paid commercial per-core **InfluxDB 3 Enterprise** licenses on every On-Premise customer.
   - **Milvus** (Standalone/Distributed) requires orchestrating `etcd`, `MinIO`/S3, and WAL/message brokers, imposing heavy operational and On-Premise packaging overhead disproportionate to a lean team.

### Two Critical Architectural Caveats to Plan Around Up Front
1. **TimescaleDB RLS Incompatibility:** TimescaleDB explicitly forbids PostgreSQL Row-Level Security (RLS) on hypertables queried by continuous aggregates, and blocks enabling/disabling RLS while columnstore compression is active. Multi-tenant isolation on `telemetry` must therefore use **schema-per-tenant**, **security-barrier views / `SECURITY DEFINER` tenant-scoped functions**, or **compressed hypertables without continuous aggregates** (relying on chunk pruning + `lttb()` downsampling), while keeping strict RLS on all relational, RAG, and **Audit Trail** tables.
2. **Managed Cloud Extension Availability (TSL vs. AWS RDS):** Neither **Amazon RDS / Aurora PostgreSQL** (no TimescaleDB support at all) nor **Azure Database for PostgreSQL Flexible Server** (Apache-2 Edition only—no compression or continuous aggregates) provides full TimescaleDB TSL features. Cloud SaaS should run on **Tiger Cloud (Timescale Cloud)** or **self-managed Kubernetes with CloudNativePG** (which also maximizes parity with On-Premise deployments).

---

## Executive Comparison Matrix

| Dimension | Unified PostgreSQL (`PG + TimescaleDB + pgvector/pgvectorscale`) | Polyglot A (`PG + InfluxDB 3 + Qdrant`) | Polyglot B (`PG + ClickHouse + Qdrant`) | Polyglot C (`PG + ClickHouse + Milvus`) |
| :--- | :--- | :--- | :--- | :--- |
| **Stateful Engines to Operate** | **1** (PostgreSQL) | **3** (PG + InfluxDB 3 + Object Store + Qdrant) | **3–4** (PG + ClickHouse + Keeper + Qdrant) | **5–6** (PG + ClickHouse + Keeper + Milvus + `etcd` + `MinIO` + WAL) |
| **Relational + Audit Trail ACID** | Native single-DB ACID transactions & FK integrity | Requires app-level / CDC sync between PG & InfluxDB/Qdrant | Requires app-level / CDC sync between PG & ClickHouse/Qdrant | Requires app-level / CDC sync across 3 stores |
| **Telemetry Compression & Aggregation** | 90%+ columnar compression (TSL), continuous aggregates, `time_bucket_gapfill`, `locf`, `interpolate`, `lttb` | Parquet on object store; **InfluxDB 3 Core lacks compactor (~72h default query cap)**; Enterprise required for historical ranges | Best-in-class columnar codecs (`DoubleDelta`, `Gorilla`, `T64`, `ZSTD`), Materialized Views, native `ASOF JOIN` | Same as Polyglot B |
| **Lab Sample ↔ Telemetry Alignment** | Native SQL `LATERAL` joins, `time_bucket_gapfill` + `locf`/`interpolate` in same DB | Cross-DB join in app layer (InfluxDB holds Telemetry, PG holds Lab Samples) | Native `ASOF JOIN` inside ClickHouse *only if* Lab Samples are replicated into ClickHouse | Same as Polyglot B |
| **RAG Vector & Hybrid Search** | `pgvector` HNSW (`halfvec`, iterative scans) + `pgvectorscale` (`StreamingDiskANN`, SBQ, label filtering) + PG `tsvector` GIN + RRF | Qdrant dense + sparse (BM25) + named vectors + ACORN filtered HNSW | Same as Polyglot A (Qdrant) | Milvus dense/sparse + multiple index types, heavy runtime dependencies |
| **Multi-Tenant Isolation** | Native RLS on relational/RAG/Audit tables; **caveat:** no RLS with Timescale continuous aggregates (use schema-per-tenant or scoped functions) | PG RLS + InfluxDB 3 Enterprise RBAC (Core lacks fine-grained RBAC) + Qdrant payload index (`is_tenant: true`) / custom sharding | PG RLS + ClickHouse `ORDER BY (tenant_id, ...)` + `ROW POLICY` + Qdrant tenant partitioning | PG RLS + ClickHouse `ROW POLICY` + Milvus DB/collection/partition-key isolation |
| **On-Premise Packaging** | **Single container** (`timescale/timescaledb-ha`) or single CloudNativePG cluster | Multi-service stack + **commercial InfluxDB 3 Enterprise license per customer** for >72h queries | Multi-service Compose / Helm chart (PG + CH + Qdrant); all Apache 2.0 / PG License | Complex Kubernetes stack (Milvus Operator + `etcd` + `MinIO` + CH + PG) |
| **Licensing Risk (Commercial SaaS + On-Prem)** | **Low–Moderate:** PG, `pgvector`, `pgvectorscale` = PostgreSQL License; TimescaleDB Community = **TSL** (permits commercial SaaS & embedded On-Prem; forbids DBaaS; blocks AWS RDS) | **High:** InfluxDB 3 Core (MIT/Apache-2) is insufficient for multi-week fermentation history; Enterprise is commercial per-CPU-core | **Very Low:** PG License + ClickHouse Apache 2.0 + Qdrant Apache 2.0 | **Very Low:** PG License + ClickHouse Apache 2.0 + Milvus Apache 2.0 |
| **Fit for 6–9 Person Team** | **Optimal (MVP – Phase 2)** | **Poor** (licensing trap + 3 engines) | **Strong escape hatch for Phase 3–4** (overkill for MVP) | **Poor** (Milvus ops footprint too heavy) |

---

## Detailed Analysis by Evaluation Dimension

### 1. Schema Modeling & Domain Alignment

BioFermentation AI manages five distinct data classes under a single domain model:

1. **Relational Master & Experimental Data (`Strain`, `Target Product`, `Experiment`, `Batch`, RBAC/users):** Strictly normalized tables with foreign keys, unique constraints (e.g., `(tenant_id, strain_code)`), and transactional state transitions. Every option requires PostgreSQL for this layer.
2. **Continuous `Telemetry` (pH, temperature, DO, RPM, aeration, feed rate):** High-frequency append-mostly sensor streams scoped to `(tenant_id, batch_id, recorded_at)`.
   - *Estimated Volume:* A 7-day **Batch** logging a wide sensor row every 5 seconds produces ~121,000 rows (or ~604,800 rows at 1 Hz). Across 50 multi-tenant customers operating 20 concurrent bioreactors each (1,000 active bioreactors at 0.2 Hz), write throughput is ~200 rows/sec (~6.3B rows/year).
   - *Schema Modeling in PostgreSQL/TimescaleDB:* A wide hypertable `(tenant_id, batch_id, recorded_at, ph, temp_c, do_pct, rpm, aeration_lpm, feed_rate_ml_h, extra_channels jsonb)` partitioned by `recorded_at` (with optional space partitioning or `segmentby = 'tenant_id, batch_id'` in columnstore compression). Note that TimescaleDB requires any `UNIQUE` or `PRIMARY KEY` index on a hypertable to include the time partitioning column (`recorded_at`) ([TimescaleDB Hypertables & Unique Indexes](https://docs.tigerdata.com/use-timescale/latest/hypertables/hypertables-and-unique-indexes/)).
3. **Irregular Offline `Lab Sample` (OD, dry cell weight/biomass, substrate concentration, `Target Product` titer):** Low-volume (2–24 samples/day per **Batch**), late-arriving (offline laboratory analyses return hours after sampling), occasionally corrected with QC flags, and tightly linked via foreign keys to `Batch` and `Domain Reviewer` sign-offs.
   - *Unified Stack Advantage:* Aligning irregular `Lab Sample` timestamps with continuous `Telemetry` (e.g., *"what were pH, DO, and feed rate at the exact moment each OD and titer Lab Sample was taken?"*) executes inside one database via SQL `LATERAL` nearest-timestamp lookups or `time_bucket_gapfill()` + `locf()`/`interpolate()` ([TimescaleDB `time_bucket_gapfill` API](https://docs.tigerdata.com/api/latest/hyperfunctions/gapfilling/time_bucket_gapfill/)).
   - *Polyglot Trade-off:* In ClickHouse, `ASOF JOIN` solves nearest-timestamp joins natively and very fast ([ClickHouse JOIN / ASOF JOIN Reference](https://clickhouse.com/docs/reference/statements/select/join)), *provided* `Lab Sample` records are continuously replicated from PostgreSQL into ClickHouse—introducing CDC/dual-write complexity and eventual consistency when offline lab values are amended.
4. **Immutable `Audit Trail` (`AI Proposal` inputs/outputs, `Domain Reviewer` approvals/rejections, provenance):**
   - Requires ACID commits coupled directly with workflow state changes (e.g., approving an **AI Proposal** atomically updates proposal status and writes the **Audit Trail** entry).
   - In PostgreSQL, immutability is enforced via a dedicated append-only role (`REVOKE UPDATE, DELETE` on `audit_trail`), `BEFORE UPDATE OR DELETE` blocking triggers, declarative range partitioning by month for archival ([PostgreSQL Declarative Partitioning](https://www.postgresql.org/docs/current/ddl-partitioning.html)), and optional per-tenant SHA-256 hash chaining (`prev_hash`, `record_hash`) for tamper evidence.
5. **RAG Document Chunks & Embeddings:** SOPs, literature, deviation reports, **Strain** dossiers, and historical **AI Proposal** rationales—typically 200k–2M chunks per enterprise tenant (50k–2M chunks total in MVP–Phase 2).

---

### 2. Time-Series Storage, Compression & Downsampling

#### PostgreSQL + TimescaleDB
- **Hypertables & Chunking:** Automatically partition `Telemetry` by time intervals into PostgreSQL child chunks; queries filtered by `batch_id` and time range prune irrelevant chunks automatically ([TimescaleDB GitHub](https://github.com/timescale/timescaledb)).
- **Columnstore Compression (TSL):** Converts older chunks from PostgreSQL row storage into compressed columnar segments (`segmentby = 'tenant_id, batch_id'`, `orderby = 'recorded_at DESC'`), routinely achieving >90% storage reduction while remaining queryable via standard SQL ([TimescaleDB Compression Docs](https://docs.tigerdata.com/use-timescale/latest/compression/)).
- **Continuous Aggregates (TSL):** Incremental materialized views (e.g., 1-minute and 15-minute rollups of pH/DO/temperature per **Batch**) refreshed automatically on background schedules. Note: real-time aggregation (combining materialized + raw recent rows) is disabled by default since TimescaleDB 2.13 and must be explicitly opted into where needed ([TimescaleDB Continuous Aggregates](https://docs.tigerdata.com/use-timescale/latest/continuous-aggregates/about-continuous-aggregates/)).
- **Gapfilling & Visual Downsampling (`timescaledb_toolkit`):** Provides `time_bucket_gapfill()`, `locf()` (last observation carried forward), `interpolate()` (linear interpolation), and `lttb()` (Largest-Triangle-Three-Buckets visual downsampling) so the backend can return an exact ~800-point curve for UI charting without transmitting 500k raw rows ([TimescaleDB Toolkit GitHub](https://github.com/timescale/timescaledb-toolkit); [Gapfilling Docs](https://docs.tigerdata.com/api/latest/hyperfunctions/gapfilling/time_bucket_gapfill/)).

#### InfluxDB 3 (Core vs. Enterprise)
- **Architecture:** Rebuilt in Rust on Apache Arrow, DataFusion (SQL + InfluxQL), and Parquet files persisted to object storage or local disk ([InfluxDB 3 Core Docs](https://docs.influxdata.com/influxdb3/core/); [InfluxDB GitHub](https://github.com/influxdata/influxdb)).
- **The 72-Hour Historical Query Trap in Core:** InfluxDB 3 Core is explicitly positioned as a *recent-data* engine without a background compactor. By default, Core writes a Parquet file every 10 minutes (`--gen1-duration=10m`) and caps queries at 432 files (`--query-file-limit=432`), yielding an effective **72-hour query window**; overriding the cap without compaction risks memory exhaustion and severe latency degradation ([InfluxDB 3 Core Docs](https://docs.influxdata.com/influxdb3/core/)).
- **Enterprise Requirement:** Historical queries across 7–14 day **Batches** and multi-month **Experiment** cohorts require **InfluxDB 3 Enterprise**, which adds the compactor, multi-node HA, and fine-grained RBAC under a commercial per-CPU-core license (its free At-Home license is strictly non-commercial and capped at 2 cores) ([InfluxDB 3 Enterprise Docs](https://docs.influxdata.com/influxdb3/enterprise/); [InfluxDB 3 Enterprise Get Started](https://docs.influxdata.com/influxdb3/enterprise/get-started/)).
- **Verdict:** Poor fit for BioFermentation AI. Paying per-core commercial Enterprise licensing for both Cloud SaaS and every On-Premise customer—just to query multi-week fermentation **Batches**—is commercially unviable compared to TimescaleDB or ClickHouse.

#### ClickHouse
- **Architecture:** Column-oriented OLAP database (Apache 2.0) built around `MergeTree` tables with sparse primary indexes, materialized views, and specialized time-series compression codecs (`DoubleDelta`, `Gorilla`, `T64`, `ZSTD`, `LZ4`) ([ClickHouse CREATE TABLE & Codecs](https://clickhouse.com/docs/reference/statements/create/table); [ClickHouse LICENSE](https://github.com/ClickHouse/ClickHouse/blob/master/LICENSE)).
- **Strengths:** Unmatched ingestion throughput (millions of rows/sec), sub-second analytical scans across billions of **Telemetry** points, and native `ASOF JOIN` for matching discrete `Lab Sample` events to nearest continuous `Telemetry` ([ClickHouse JOIN Reference](https://clickhouse.com/docs/reference/statements/select/join)).
- **Limitations for MVP:** Not an OLTP store—point `UPDATE`/`DELETE` mutations are heavy and asynchronous, no foreign keys, no multi-table ACID transactions, and clustering requires running **ClickHouse Keeper**. Always requires PostgreSQL alongside it plus an ingestion/sync pipeline.
- **Verdict:** Best-in-class **Phase 3–4 OLAP offload** if BioFermentation AI expands into high-frequency industrial biomanufacturing fleets (>10k writes/sec or tens of billions of **Telemetry** rows queried across tenants/years).

---

### 3. Vector Search for RAG

#### `pgvector` + `pgvectorscale` (Unified PostgreSQL)
- **`pgvector`:** Open-source under the permissive **PostgreSQL License** ([pgvector GitHub](https://github.com/pgvector/pgvector)). Supports exact search, `IVFFlat`, and `HNSW` indexes; `halfvec` (2-byte float16) halves HNSW memory footprint and raises the HNSW index dimension cap from 2,000 to 4,000; **iterative index scans** (introduced in `pgvector` v0.8.0 via `hnsw.iterative_scan = relaxed_order | strict_order`) resolve the classic filtered-HNSW overfiltering bug where selective `WHERE tenant_id = ... AND strain_id = ...` filters returned fewer than `LIMIT` rows ([pgvector GitHub](https://github.com/pgvector/pgvector)).
- **`pgvectorscale`:** Open-source under the **PostgreSQL License** (not TSL) ([pgvectorscale GitHub](https://github.com/timescale/pgvectorscale)). Adds **StreamingDiskANN** (disk-backed graph index inspired by Microsoft DiskANN), **Statistical Binary Quantization (SBQ)** for dramatically lower RAM usage at 10M–50M+ vector scale, and native **label-based filtered vector search** (`smallint[]` labels indexed inside the graph) ([pgvectorscale GitHub](https://github.com/timescale/pgvectorscale)).
- **Hybrid Search in PostgreSQL:** Combine `pgvector`/`pgvectorscale` dense similarity with PostgreSQL native full-text search (`tsvector` generated columns + GIN indexes) ([PostgreSQL Full Text Search](https://www.postgresql.org/docs/current/textsearch.html)) fused via SQL Reciprocal Rank Fusion (RRF). Crucial for biotech RAG where exact **Strain** codes (e.g., `E. coli BL21(DE3)`), chemical formulas, and SOP identifiers must match lexically alongside semantic similarity.
- **Practical Scale Envelope:** Comfortably handles MVP–Phase 2 (up to ~5–10M vectors in RAM with `pgvector` `halfvec` HNSW, and 10M–50M+ vectors with `pgvectorscale` StreamingDiskANN) with full transactional consistency against relational RBAC and **Audit Trail** records.

#### Qdrant
- **Architecture & License:** Written in Rust, distributed under **Apache 2.0** ([Qdrant GitHub](https://github.com/qdrant/qdrant)). Single lightweight binary / Docker container.
- **Strengths:** First-class **hybrid queries** combining named dense vectors, sparse vectors (BM25/IDF modifiers), and score fusion in one query API ([Qdrant Hybrid Queries](https://qdrant.tech/documentation/concepts/hybrid-queries/)); strong filtered HNSW including payload indexing (`is_tenant: true`) and ACORN for multi-filter low-selectivity queries ([Qdrant Indexing](https://qdrant.tech/documentation/concepts/indexing/)); **tiered multi-tenancy** promoting large enterprise tenants from shared payload-partitioned shards to dedicated custom shard keys ([Qdrant Multiple Partitions / Multitenancy](https://qdrant.tech/documentation/guides/multiple-partitions/)).
- **Trade-off for MVP:** Introduces a second database to deploy, back up, secure, and synchronize with PostgreSQL document deletions, **Strain** ACL changes, and **Audit Trail** provenance.
- **Verdict:** The clear **Phase 3–4 vector escape hatch** if RAG exceeds ~50M vectors, requires multi-vector late interaction (e.g., ColBERT) at high QPS, or requires physical shard isolation for noisy-neighbor enterprise tenants.

#### Milvus
- **Architecture & License:** Distributed under **Apache 2.0** ([Milvus GitHub](https://github.com/milvus-io/milvus)). Offers three modes: **Milvus Lite** (embedded Python library for local prototyping/edge), **Milvus Standalone** (single-machine Docker), and **Milvus Distributed** (Kubernetes cluster separating Proxy, Query, Data, Index, and Streaming nodes) ([Milvus Architecture Overview](https://milvus.io/docs/architecture_overview.md); [Milvus Lite Docs](https://milvus.io/docs/milvus_lite.md)).
- **Operational Overhead:** Production Standalone/Distributed deployments require three external infrastructure dependencies: **`etcd`** (metadata/coordination), **`MinIO`/S3** (object storage for segments/indexes), and a **WAL/message store** (`Woodpecker`/`RockSMQ` in standalone; `Pulsar`/`Kafka` in distributed) ([Milvus Standalone Docker Docs](https://milvus.io/docs/install_standalone-docker.md); [Milvus Architecture Overview](https://milvus.io/docs/architecture_overview.md)).
- **Multi-Tenancy:** Supports database-level, collection-level, partition-level, and partition-key isolation ([Milvus Multi-Tenancy Docs](https://milvus.io/docs/multi_tenancy.md)).
- **Verdict:** Built for billion-vector scale; operationally excessive for a 6–9 person team shipping On-Premise containers to biotech labs.

---

### 4. Multi-Tenant Isolation & Security

| Layer | Unified PostgreSQL Pattern | Key Gotchas / Mitigations |
| :--- | :--- | :--- |
| **Relational Tables (`Strain`, `Target Product`, `Experiment`, `Batch`, `Lab Sample`, `AI Proposal`, `Audit Trail`)** | Shared tables with `tenant_id NOT NULL` + PostgreSQL **Row-Level Security (RLS)** (`ENABLE` + `FORCE ROW LEVEL SECURITY`) bound to transaction-local `SET LOCAL app.tenant_id = ...` ([PostgreSQL Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)). | Never connect the application as a superuser or bypass-RLS role; enforce `FORCE ROW LEVEL SECURITY` so even the table owner is bound. |
| **RAG Embeddings (`rag_chunks`)** | Same shared table + PostgreSQL RLS + composite B-tree/label index on `tenant_id` (`pgvector` v0.8+ iterative scans or `pgvectorscale` label filtering). | For very large tenants (>5M chunks), partition `rag_chunks` by `tenant_id` (`PARTITION BY LIST`) or migrate tenant to dedicated schema/Qdrant shard in Phase 3–4. |
| **Time-Series `Telemetry` Hypertables** | **Critical TimescaleDB constraint:** TimescaleDB explicitly documents that **RLS must NOT be enabled on a hypertable queried by continuous aggregates** ([TimescaleDB Continuous Aggregates Troubleshooting](https://docs.tigerdata.com/use-timescale/latest/continuous-aggregates/troubleshooting/)), and **enabling/disabling RLS is blocked on compressed chunks** ([TimescaleDB Compression Docs](https://docs.tigerdata.com/use-timescale/latest/compression/)). | **Mitigation A (Recommended for MVP Cloud SaaS):** Keep `telemetry` uncompressed for active **Batches**, compress closed **Batches** (`segmentby = 'tenant_id, batch_id'`), and expose `telemetry` and continuous aggregates exclusively through `SECURITY DEFINER` SQL functions or tenant-scoped views enforcing `tenant_id = current_setting('app.tenant_id', true)::uuid`, while keeping direct table privileges revoked from the app role.<br>**Mitigation B (Enterprise / On-Premise):** Use **schema-per-tenant** or **dedicated database/container per tenant**—which eliminates cross-tenant RLS friction entirely and aligns natively with On-Premise private cloud deployments. |

*Polyglot Comparison:* ClickHouse supports shared-table multi-tenancy with `ORDER BY (tenant_id, batch_id, recorded_at)` and native `CREATE ROW POLICY` ([ClickHouse Row Policies](https://clickhouse.com/docs/reference/statements/create/row-policy)). Qdrant supports payload partitioning (`is_tenant: true`) and custom shard keys ([Qdrant Multiple Partitions](https://qdrant.tech/documentation/guides/multiple-partitions/)). However, enforcing consistent tenant authorization across 2–3 separate engines multiplies audit surface and misconfiguration risk compared to one PostgreSQL authority.

---

### 5. Licensing, Cloud Hosting & On-Premise Packaging

#### Licensing Verification (Commercial SaaS + Commercial On-Premise Distribution)

| Component | License | Commercial Cloud SaaS Backend? | Commercial On-Premise Container Bundling? | Key Caveat |
| :--- | :--- | :--- | :--- | :--- |
| **PostgreSQL** | [PostgreSQL License](https://www.postgresql.org/about/licence/) (permissive OSS) | Permitted | Permitted | None |
| **`pgvector`** | [PostgreSQL License](https://github.com/pgvector/pgvector) | Permitted | Permitted | None |
| **`pgvectorscale`** | [PostgreSQL License](https://github.com/timescale/pgvectorscale) | Permitted | Permitted | Open-source (NOT TSL) |
| **TimescaleDB Apache-2 Edition** | [Apache 2.0](https://docs.tigerdata.com/about/latest/timescaledb-editions/) | Permitted | Permitted | Lacks compression, continuous aggregates, retention policies, and TSL hyperfunctions |
| **TimescaleDB Community Edition** | [Timescale License (TSL)](https://github.com/timescale/timescaledb/blob/main/tsl/LICENSE-TIMESCALE) | **Permitted** (application backend) | **Permitted** (unmodified standalone container/package powering BioFermentation AI) | **Prohibits offering a competing managed DBaaS.** Must not expose raw DB-as-a-Service to customers; confirm unmodified distribution terms with legal counsel before shipping On-Premise appliance bundles. |
| **ClickHouse** | [Apache 2.0](https://github.com/ClickHouse/ClickHouse/blob/master/LICENSE) | Permitted | Permitted | None |
| **Qdrant** | [Apache 2.0](https://github.com/qdrant/qdrant) | Permitted | Permitted | None |
| **Milvus** | [Apache 2.0](https://github.com/milvus-io/milvus) | Permitted | Permitted | Heavy third-party runtime stack |
| **InfluxDB 3 Core / Enterprise** | Core: MIT/Apache-2; Enterprise: Commercial per-core ([InfluxDB 3 Enterprise](https://docs.influxdata.com/influxdb3/enterprise/)) | Core insufficient (>72h); Enterprise requires paid license | Enterprise requires commercial license per On-Premise customer | High commercial friction for On-Premise biotech deployments |

#### Managed Cloud vs. On-Premise Packaging Parity
- **AWS RDS / Aurora PostgreSQL Trap:** Amazon RDS and Aurora support `pgvector`, `pg_partman`, and `pg_cron`, but **do NOT support TimescaleDB** ([AWS RDS PostgreSQL Supported Extensions](https://docs.aws.amazon.com/AmazonRDS/latest/PostgreSQLReleaseNotes/postgresql-extensions.html)).
- **Azure Database for PostgreSQL Flexible Server:** Supports `pgvector` and **TimescaleDB Apache-2 Edition only** (`timescaledb.license = apache`)—no columnar compression or continuous aggregates ([Azure PostgreSQL Flexible Server Extensions](https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/concepts-extensions)).
- **Recommended Dual-Deployment Packaging:**
  - **On-Premise / Private Cloud (Small–Mid Lab):** Single Docker Compose service running the official **`timescale/timescaledb-ha`** image, which bundles PostgreSQL, TimescaleDB Community, `timescaledb_toolkit`, `pgvector`, `pgvectorscale`, and Patroni HA ([`timescale/timescaledb-ha` Docker Hub](https://hub.docker.com/r/timescale/timescaledb-ha)).
  - **Cloud SaaS & Enterprise Kubernetes On-Premise:** Either **Tiger Cloud (Timescale Cloud)** for zero-ops Cloud SaaS, or **CloudNativePG** (CNCF Kubernetes operator for PostgreSQL with HA failover, PITR backups to S3/MinIO, and declarative extension/image management) ([CloudNativePG Documentation](https://cloudnative-pg.io/documentation/current/)) so Cloud SaaS and enterprise Private Cloud share an identical container topology.
  - **AWS RDS Fallback (if forced onto RDS by a customer):** Standard PostgreSQL declarative `PARTITION BY RANGE (recorded_at)` + `pg_partman` + `pg_cron` + `pgvector` works cleanly on RDS, at the cost of ~5–10× larger `Telemetry` storage (no Timescale columnstore compression) and application-layer LTTB downsampling.

---

## Phased Architecture Roadmap (MVP vs. Phase 2–4)

### Phase 1 (MVP) & Phase 2 (Commercial SaaS + Early On-Premise)
- **Stack:** Single **PostgreSQL 16/17** cluster with **TimescaleDB Community (TSL)** + **`timescaledb_toolkit`** + **`pgvector`** (and **`pgvectorscale`** pre-installed via `timescale/timescaledb-ha`).
- **Schema Strategy:**
  - Relational tables (`strains`, `target_products`, `experiments`, `batches`, `lab_samples`, `ai_proposals`, `audit_trail`) with strict PostgreSQL RLS (`FORCE ROW LEVEL SECURITY`) and foreign keys.
  - `telemetry` hypertable with chunk interval sized to 7 days, columnstore compression enabled on chunks older than 14 days (`segmentby = 'tenant_id, batch_id'`), and tenant-scoped access via `SECURITY DEFINER` query functions / views (avoiding the TimescaleDB RLS + continuous aggregates conflict). Use `lttb()` for UI chart downsampling and `time_bucket_gapfill()` + `locf()`/`interpolate()` for aligning `Telemetry` with `Lab Samples`.
  - `rag_chunks` table using `pgvector` `halfvec` HNSW + iterative index scans (`hnsw.iterative_scan = relaxed_order`) combined with `tsvector` GIN full-text search and SQL Reciprocal Rank Fusion (RRF), governed by the same PostgreSQL RLS policies.
  - `audit_trail` partitioned by month (`PARTITION BY RANGE`), append-only permissions (`REVOKE UPDATE, DELETE`), blocking mutation triggers, and per-tenant hash chaining.
- **Deployment:** Docker Compose (`timescale/timescaledb-ha`) for single-site On-Premise; Tiger Cloud or CloudNativePG on Kubernetes (with 1 primary + 1 read replica for heavy analytics/ML exports) for Multi-Tenant Cloud SaaS.

### Phase 3–4 (Scale-Out Escape Hatches — Only When Triggered)
Introduce polyglot stores **strictly behind repository/service interfaces** when quantitative thresholds are crossed—never speculatively:

| Trigger Condition | Component to Introduce | Responsibility Split |
| :--- | :--- | :--- |
| Sustained **Telemetry** ingestion > **10,000 rows/sec**, raw history > **50B rows**, or heavy multi-year cross-**Batch** ML feature extraction / `ASOF JOIN` OLAP saturating PostgreSQL read replicas | **ClickHouse** (Apache 2.0) | Offload historical/fleet `Telemetry` analytics & ML feature pipelines via CDC/event bus; keep PostgreSQL as system-of-record for relational metadata, `Lab Sample`, `AI Proposal`, and `Audit Trail`. |
| RAG corpus > **50M vectors**, heavy multi-tenant noisy-neighbor contention, or requirement for native multi-vector / ColBERT + sparse BM25 hybrid retrieval at strict p99 latency | **Qdrant** (Apache 2.0) | Offload vector index with `is_tenant: true` payload indexing and custom shard keys for large enterprise tenants; keep document metadata, ACLs, and `Audit Trail` in PostgreSQL with transactional outbox sync. |
| Enterprise customer mandates strict zero-TSL (pure OSI-approved OSS only) on-premise compliance | **PostgreSQL Native Partitioning** (or **TimescaleDB Apache-2 Edition**) + **ClickHouse** | Drop TSL compression/continuous aggregates; rely on native PG partitioning for small labs or Apache-2.0 ClickHouse for large Telemetry volumes. |

---

## Primary Sources

1. PostgreSQL Global Development Group — *Row Security Policies*: https://www.postgresql.org/docs/current/ddl-rowsecurity.html
2. PostgreSQL Global Development Group — *Table Partitioning (Declarative Partitioning)*: https://www.postgresql.org/docs/current/ddl-partitioning.html
3. PostgreSQL Global Development Group — *Full Text Search (`tsvector` & GIN)*: https://www.postgresql.org/docs/current/textsearch.html
4. PostgreSQL Global Development Group — *The PostgreSQL Licence*: https://www.postgresql.org/about/licence/
5. Timescale / Tiger Data — *TimescaleDB Repository*: https://github.com/timescale/timescaledb
6. Timescale / Tiger Data — *Timescale License (`LICENSE-TIMESCALE`)*: https://github.com/timescale/timescaledb/blob/main/tsl/LICENSE-TIMESCALE
7. Tiger Data (Timescale) — *TimescaleDB Editions (Apache 2 vs. Community/TSL)*: https://docs.tigerdata.com/about/latest/timescaledb-editions/
8. Tiger Data (Timescale) — *About Continuous Aggregates*: https://docs.tigerdata.com/use-timescale/latest/continuous-aggregates/about-continuous-aggregates/
9. Tiger Data (Timescale) — *Continuous Aggregates Troubleshooting (RLS Limitation)*: https://docs.tigerdata.com/use-timescale/latest/continuous-aggregates/troubleshooting/
10. Tiger Data (Timescale) — *Compression / Columnstore Documentation*: https://docs.tigerdata.com/use-timescale/latest/compression/
11. Tiger Data (Timescale) — *Hypertables and Unique Indexes*: https://docs.tigerdata.com/use-timescale/latest/hypertables/hypertables-and-unique-indexes/
12. Tiger Data (Timescale) — *`time_bucket_gapfill()` API Reference*: https://docs.tigerdata.com/api/latest/hyperfunctions/gapfilling/time_bucket_gapfill/
13. Timescale — *`timescaledb-toolkit` (`lttb`, `locf`, `interpolate`)*: https://github.com/timescale/timescaledb-toolkit
14. Timescale — *`timescale/timescaledb-ha` Official Docker Image*: https://hub.docker.com/r/timescale/timescaledb-ha
15. `pgvector` — *Official GitHub Repository (HNSW, `halfvec`, Iterative Scans, License)*: https://github.com/pgvector/pgvector
16. Timescale — *`pgvectorscale` Official GitHub Repository (StreamingDiskANN, SBQ, Label Filtering, PostgreSQL License)*: https://github.com/timescale/pgvectorscale
17. Amazon Web Services — *Supported Extensions for Amazon RDS for PostgreSQL*: https://docs.aws.amazon.com/AmazonRDS/latest/PostgreSQLReleaseNotes/postgresql-extensions.html
18. Microsoft Azure — *PostgreSQL Extensions on Azure Database for PostgreSQL Flexible Server*: https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/concepts-extensions
19. CloudNativePG (CNCF) — *Official Documentation*: https://cloudnative-pg.io/documentation/current/
20. InfluxData — *InfluxDB 3 Core Documentation*: https://docs.influxdata.com/influxdb3/core/
21. InfluxData — *InfluxDB 3 Enterprise Documentation*: https://docs.influxdata.com/influxdb3/enterprise/
22. InfluxData — *InfluxDB 3 Enterprise Get Started & Licensing*: https://docs.influxdata.com/influxdb3/enterprise/get-started/
23. InfluxData — *InfluxDB Repository*: https://github.com/influxdata/influxdb
24. ClickHouse — *Official Apache 2.0 License*: https://github.com/ClickHouse/ClickHouse/blob/master/LICENSE
25. ClickHouse — *`CREATE TABLE` & Compression Codecs Reference*: https://clickhouse.com/docs/reference/statements/create/table
26. ClickHouse — *`JOIN` & `ASOF JOIN` Reference*: https://clickhouse.com/docs/reference/statements/select/join
27. ClickHouse — *`CREATE ROW POLICY` Reference*: https://clickhouse.com/docs/reference/statements/create/row-policy
28. Qdrant — *Official GitHub Repository (Apache 2.0)*: https://github.com/qdrant/qdrant
29. Qdrant — *Multitenancy & Custom Sharding Guide*: https://qdrant.tech/documentation/guides/multiple-partitions/
30. Qdrant — *Hybrid Queries Documentation*: https://qdrant.tech/documentation/concepts/hybrid-queries/
31. Qdrant — *Payload Indexing & Filtered Search*: https://qdrant.tech/documentation/concepts/indexing/
32. Milvus — *Official GitHub Repository (Apache 2.0)*: https://github.com/milvus-io/milvus
33. Milvus — *Architecture Overview*: https://milvus.io/docs/architecture_overview.md
34. Milvus — *Multi-Tenancy Documentation*: https://milvus.io/docs/multi_tenancy.md
35. Milvus — *Milvus Lite Documentation*: https://milvus.io/docs/milvus_lite.md
36. Milvus — *Install Milvus Standalone with Docker Compose*: https://milvus.io/docs/install_standalone-docker.md
