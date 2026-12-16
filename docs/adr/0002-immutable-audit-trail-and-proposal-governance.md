---
status: accepted
---

# Immutable Hash-Chained Audit Trail, Pseudonymized Erasure, and Non-Editable AI Proposal Snapshots

We enforce governance and regulatory traceability using an append-only, per-`Organization` SHA-256 hash-chained PostgreSQL `Audit Trail` (`audit_events` with `UPDATE`/`DELETE` revoked on the application role) paired with content-addressed encrypted payload blobs in object storage, resolve Vietnam PDPD/PDPL erasure requests via irreversible actor pseudonymization rather than record deletion, and freeze `AI Proposal` snapshots upon entering `pending_review` so reviewer changes create a linked `superseded` → v2 revision rather than mutating the original proposal in place.

## Considered Options

- **Inline PostgreSQL JSONB audit log + hard user deletion + mutable review edits:** Simpler initial schema, but bloats PostgreSQL with 20–50 KB LLM prompts/context, breaks ALCOA+ attribution or hash chains when a user requests personal-data erasure under Vietnam PDPD, and blurs what the AI originally proposed versus what the `Domain Reviewer` modified.
- **External WORM ledger (e.g., AWS QLDB / blockchain) from Day 1:** Strong external immutability, but adds operational complexity and breaks portability for air-gapped On-Premise deployments.
- **Hash-chained PostgreSQL `Audit Trail` + immutable object-storage blobs + actor pseudonymization + frozen `AI Proposal` snapshots (chosen):** Keeps PostgreSQL lean while cryptographically binding raw files, rendered AI prompts/outputs, and sign-off attestations across both Cloud SaaS (S3) and On-Premise (MinIO), satisfies both Vietnam PDPD erasure and ALCOA+ immutability, and preserves an exact diff between AI output and human-revised proposals.

## Consequences

- Every `AI Proposal` entering `pending_review` is read-only; reviewer edits must flow through a "Revise as new version" transition that marks the prior version `superseded` and links the successor.
- User deletion workflows must wipe PII from identity tables and substitute a non-identifying tombstoned actor token while leaving `audit_events` rows and hash chains untouched.
- Application code must write large AI execution snapshots (rendered prompts, retrieved citation payloads, raw model responses) to immutable object storage before inserting the `audit_events` row carrying `payload_sha256` and `payload_uri`.
- `Org Admin` does not implicitly inherit `Domain Reviewer` approval authority, and `Audit Trail` hash-chain verification must be exposed as an integrity check and included in compliance export bundles.
