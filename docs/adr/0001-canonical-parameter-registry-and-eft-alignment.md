---
status: accepted
---

# Canonical Parameter Registry with Dual Raw/Normalized Units and Query-Time EFT Alignment

We store continuous `Telemetry` and discrete offline `Lab Sample` measurements in narrow, parameter-referenced rows carrying both the original raw value/unit and an algebraically normalized canonical value/unit (aligned with Allotrope Simple Model / QUDT), while preserving exact UTC timestamps plus derived `Elapsed Fermentation Time (EFT)` and aligning irregular `Lab Sample` records to `Telemetry` at query or feature-extraction time rather than resampling at ingestion.

## Considered Options

- **Wide hardcoded parameter tables + ingest-time resampling:** Simpler initial SQL for core signals (`ph`, `temp`, `do`), but requires schema migrations for lab-specific probes and analytical `Lab Sample` tests, loses original unit provenance, and bakes interpolation assumptions irreversibly into raw historical records.
- **Narrow Canonical Parameter Registry + dual raw/canonical storage + query-time alignment (chosen):** Seeds ~22 standard fermentation parameters alongside `Organization`-defined custom parameters, permits only deterministic algebraic unit conversions (keeping physically non-interconvertible measures such as `DO % air sat` vs `DO mg/L` and `product_titer g/L` vs `enzyme_activity U/mL` as distinct parameters), and preserves exact raw timestamps for ALCOA+ auditability.

## Consequences

- Downstream TimescaleDB schemas and analytics queries must join or filter by `parameter_id` and use `time_bucket_gapfill()` / interpolation with explicit tolerance windows (`unaligned` flag beyond tolerance) instead of assuming pre-aligned fixed-grid columns.
- Any `Mapping Profile` that supplies relative `EFT` hours without wall-clock timestamps must derive UTC `recorded_at` from the parent `Batch`'s `inoculation_at` during ingestion.
