---
status: accepted
---

# On-Premise Dual-Edition Packaging, Certified GPU Tiers, Decoupled Model Packs, and Offline Organizational Licensing

We package self-hosted BioFermentation AI in **two official editions** sharing identical OCI images (`ADR-0004`) wrapped by a thin **`biofermctl`** operator CLI—a **Single-Node Lab Edition (`Docker Compose`)** and an **Enterprise Private Cloud / K8s Edition (`Helm` chart targeting K3s/Kubernetes + CloudNativePG)**—supporting three `LiteLLM Proxy` AI modes (`local_gpu`, `external_gateway`, and CPU-only `disabled`). All On-Premise tiers standardize on **`BAAI/bge-m3` + `BAAI/bge-reranker-v2-m3`** (on `HF TEI`) to guarantee zero-reindex vector portability across hardware upgrades, collapse `bio:reasoning` and `bio:fast` onto a single `vLLM` instance on single-GPU servers, separate lightweight quarterly **Application Release Bundles (~1.5–3 GB)** from immutable **Model Weight Packs (10–130 GB, `HF_HUB_OFFLINE=1`)**, enforce **MinIO-first coordinated backups** with **snapshot-based rollback** (never running destructive `alembic downgrade` in production), and govern offline deployments via **Ed25519-signed organizational license files** with a **30-day grace period transitioning to Graceful Read-Only Mode**.

## Considered Options

- **Single Kubernetes/K3s-only On-Premise target (dropping Docker Compose):** Reduces manifest maintenance to one format, but raises operational friction too high for Vietnamese university labs and small R&D institutes without Kubernetes administrators.
- **Unified monolithic air-gapped release bundle (application OCI images + LLM weights together):** Simplifies initial transfer into a single file, but forces 30–130 GB downloads/transfers for every quarterly release or CVE patch.
- **Tier-specific embedding models (`Qwen3-Embedding-0.6B` on Tier 1 vs `4B` on Tier 2–3):** Slightly boosts multilingual MTEB scores at higher tiers, but breaks `pgvector` embedding compatibility and forces full `Knowledge Document` re-indexing whenever a lab upgrades GPU hardware.
- **Hardware-fingerprinted offline licenses (MAC/TPM/cluster-UID lock) or hard expiry lockout:** Tighter anti-copy control, but causes severe support outages during VM migrations, NIC/GPU replacements, or K8s node rebuilds in air-gapped sites, and risks blocking scientific `Batch` data or regulatory `Audit Trail` access upon renewal delays.
- **Dual Compose + Helm editions with `biofermctl`, 3 AI modes, universal `bge-m3` embeddings, decoupled model packs, snapshot-only rollback, and Ed25519 organizational licensing with graceful read-only expiry (chosen):** Matches both small Vietnamese lab hosts and enterprise Kubernetes teams, keeps patches ~1.5–3 GB, guarantees seamless hardware tier upgrades without vector re-indexing, protects scientific and ALCOA+ `Audit Trail` continuity, and enables verifiable air-gapped acceptance via `biofermctl doctor --certify`.

## Consequences

- Every On-Premise container defaults to zero outbound internet egress (`HF_HUB_OFFLINE=1` enforced on `vLLM`/`TEI`); outbound network egress is opened on `LiteLLM Proxy` solely when `ai.mode = external_gateway`.
- Tier 1 entry hardware (`1× 24 GB GPU` running `Qwen3.5-9B`) must pass the embedded 10–15 case offline Vietnamese fermentation certification suite (`biofermctl doctor --certify`) or surface an explicit exploratory-hardware notice during UAT.
- Backups always snapshot content-addressed `MinIO` buckets *before* capturing PostgreSQL/TimescaleDB so restored `Audit Trail` rows never point to missing `ADR-0002` encrypted provenance blobs; operators must complete an install-time offline KEK recovery escrow checklist.
- Quarterly On-Premise releases carry a 12-month security/bugfix LTS window (supporting N through N-3); upgrades require an automated pre-upgrade snapshot and roll back exclusively by restoring that snapshot and reverting pinned OCI image tags.
- `biofermctl support-bundle` exports redacted configs, health metrics, and scrubbed structured JSON logs (`ADR-0004`) with a human-inspectable manifest, strictly excluding database rows, `Batch`/`Telemetry`/`Lab Sample` values, `Knowledge Document`s, and LLM prompts/outputs.
