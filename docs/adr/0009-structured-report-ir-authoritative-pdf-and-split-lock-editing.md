---
status: accepted
---

# Canonical Structured Report IR, Authoritative Signed PDF vs. Working-Copy DOCX, and Split-Lock Draft Editing

We represent every `technical_report` `AI Proposal` as a schema-validated **Structured Report IR (JSON)** bound to its immutable `Evidence Snapshot` and pre-rendered 300 DPI static chart artifacts, enforce a **Split-Lock draft editing boundary** (allowing `Researcher` narrative refinement and section/chart toggles while keeping all measured tables, charts, and citations read-only), and render both **PDF** (WeasyPrint with bundled Vietnamese-safe fonts) and **DOCX** (`python-docx`) deterministically on `worker-io`—designating the signed PDF as the sole authoritative record of `Domain Reviewer` approval (bound via two-stage SHA-256 hashing) while explicitly labeling DOCX exports as editable working copies.

## Considered Options

- **Editable DOCX round-tripping as the approved record (with headless Chromium / Pandoc):** Familiar for researchers used to editing Word files, but breaks `ADR-0002` cryptographic hash integrity once modified outside the platform, invites accidental tampering with measured `Telemetry`/`Lab Sample` values or citations, and pulls heavy Chromium dependencies into air-gapped On-Premise containers.
- **PDF-only export (deferring DOCX to Phase 2):** Simplest governance boundary, but blocks immediate adoption in Vietnamese university, institute, and enterprise R&D labs that routinely reuse report sections and tables in Bộ KH&CN grant dossiers, theses, and internal presentations.
- **Strictly read-only AI-generated report drafts (no manual narrative edits):** Simplest citation enforcement, but frustrates scientists who need to tighten biological interpretation or add experimental context before submitting to a `Domain Reviewer`.
- **Canonical Structured Report IR + WeasyPrint authoritative PDF + `python-docx` working-copy DOCX + Split-Lock editing (chosen):** Preserves ALCOA+ data integrity and exact two-stage hash binding (`content_hash` → sign-off attestation → `rendered_pdf_sha256`), guarantees identical Vietnamese diacritic rendering in Cloud SaaS and air-gapped On-Premise without Chromium bloat, enables Phase 3–4 Vietnam CA (PAdES) PDF signing, and still delivers practical editable Word copies without compromising the approved record.

## Consequences

- `Researcher` edits during `draft` are restricted to narrative text sections and section/chart toggles; FastAPI re-runs mechanical citation-handle and JSON schema validation before transitioning a `technical_report` to `pending_review`.
- Every `pending_review` snapshot computes a pre-signature `content_hash` over the frozen Structured Report IR JSON, chart PNG hashes, and `evidence_snapshot_hash`; upon `approved`, `worker-io` embeds the `Domain Reviewer` electronic sign-off block and QR verification link into the final PDF, stores it immutably in S3/MinIO, and logs `rendered_pdf_sha256` in the `Audit Trail`.
- Every DOCX export carries a persistent footer notice clarifying that the signed PDF in the `Audit Trail` is the authoritative record; externally modified DOCX files cannot overwrite an `approved` `AI Proposal` (changes must follow the `superseded` → v2 workflow inside the application).
- All lifecycle states (`draft`, `pending_review`, `approved`, `approved + evidence_stale`, `rejected`, `superseded`) are visually enforced across both PDF and DOCX renderers, and OOD `Forecast Run`s (`in_domain = false`) hard-suppress forecast plots in favor of MPCA $T^2$/SPE excursion charts.
