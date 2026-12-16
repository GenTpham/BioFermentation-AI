---
status: accepted
---

# Small-Sample Tiered ML Gating, Per-Lab Model Cohort Isolation, and Out-of-Domain Forecast Suppression

We isolate every forecasting and multivariate monitoring model inside a strict per-`Lab` `Model Cohort`—`(Lab, Strain, Target Product, fermentation_mode, vessel_class)`—gate analytical capabilities by clean `harvested` `Batch` count (`N < 5` analytics-only; `5–14` exploratory linear/GP with `parameter_adjustment` `AI Proposal`s blocked; `15+` regularized `LightGBM` + `MAPIE` CV+/Jackknife+ conformal intervals + `SHAP`), enforce `Batch`-grouped cross-validation (`LOBO` / `GroupKFold`), keep the MVP `worker-ml` stack CPU-only without PyTorch (deferring `BayBE`/`BoTorch` Bayesian Optimization to Phase 2 and deep/hybrid models to Phase 3), and **hard-suppress point forecasts whenever a `Batch` triggers Out-of-Domain (OOD) alerts** ($T^2 > T^2_{0.99}$, $\text{SPE} > \text{SPE}_{0.99}$, or out-of-range operating inputs), pivoting immediately to `deviation_diagnosis`.

## Considered Options

- **Cross-`Lab` / cross-scale pooling or cross-`Organization` shared foundation models:** Reaches higher sample counts faster for new labs, but leaks proprietary biotech `Strain`/yield IP across customers and confounds `shake_flask` vs. `benchtop_bioreactor` physical transfer kinetics.
- **Deep sequence forecasting (`PyTorch Forecasting`) or unrestricted tree models from `N = 5`:** Uniform single model family across datasets, but severely overfits 5–50 R&D `Batch`es, leaks temporal autocorrelation if split across timestamps, pulls heavy PyTorch dependencies into the MVP container, and cannot extrapolate safely.
- **Best-effort point forecasts with soft warnings on OOD `Batch`es:** Always returns a headline number, but encourages researchers to act on extrapolated or contaminated-`Batch` hallucinations that waste 3–14 days of bioreactor capacity.
- **Strict per-`Lab` `Model Cohort` isolation + 3-tier sample-size gating + `Batch`-grouped conformal UQ + OOD point-forecast suppression (chosen):** Protects biotech IP, prevents silent overconfidence on small Vietnamese R&D datasets, keeps MVP `worker-ml` lightweight and deterministic on CPU, and aligns every ML recommendation with `Domain Reviewer` governance (`ADR-0002`, `ADR-0005`).

## Consequences

- `contaminated` and `aborted` `Batch`es (plus `Lab Sample` `contamination_check = confirmed` or `> 20%` `sensor_fault`/missing core `Telemetry`) are automatically excluded from `Model Version` training and `Golden Batch Envelope` construction, while remaining selectable as negative examples in comparison and deviation views.
- Every `Model Version` is trained explicitly on `worker-ml` (`Procrastinate`), stored immutably in S3/MinIO with `model_artifact_hash`, library versions, exact training `batch_ids[]`, LOBO metrics, and conformal quantiles, and referenced inside `Evidence Snapshot`s (`ML:<model_id>@v<n>`) for `Audit Trail` replay.
- `Forecast Run`s remain immediate read-only observational artifacts; actionable `parameter_adjustment` `AI Proposal`s require `N >= 15`, `in_domain = true`, mechanical physical/equipment range validation in FastAPI, and `Domain Reviewer` approval.
- Phase 2 Bayesian Optimization (`BayBE` primary candidate, verified via a 1-week spike against `Ax`+`BoTorch`) plugs into the same Ask-Tell `doe_plan` `AI Proposal` → `Domain Reviewer` approval → `planned` `Batch` materialization contract introduced by MVP Classical DoE (`pydoe` + `statsmodels`).
