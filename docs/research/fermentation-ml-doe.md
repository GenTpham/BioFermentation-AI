# Fermentation ML Forecasting, Batch Alignment/MVDA, Explainability, and DoE/Bayesian Optimization Library Research

**Ticket:** [GenTpham/BioFermentation-AI#5](https://github.com/GenTpham/BioFermentation-AI/issues/5) (Parent Map: [#2](https://github.com/GenTpham/BioFermentation-AI/issues/2); Unblocks: [#11](https://github.com/GenTpham/BioFermentation-AI/issues/11))  
**Scope:** Open-source Python ML, time-series forecasting, batch alignment & multivariate statistical process control (MVDA/MPCA/MPLS, DTW), uncertainty quantification (UQ), explainability (SHAP), and Design of Experiments / Bayesian Optimization (DoE/RSM/BO) libraries for **BioFermentation AI**.  
**Domain Constraints:** Liquid batch and fed-batch fermentation in Vietnamese R&D laboratories (1L–50L bioreactors & shake flasks, scaling to pilot/plant); small initial datasets (**5–50 historical `Batch`es** per `(Strain, Target Product)` pair) pairing high-frequency `Telemetry` with sparse, irregular offline `Lab Samples`; lean engineering team (6–9 people); commercial-friendly permissive open-source licenses (MIT / BSD / Apache 2.0); mandatory `Domain Reviewer` sign-off and `Audit Trail` provenance for every `AI Proposal`.

---

## Executive Summary

1. **No deep learning in MVP (`< 100` `Batch`es):** Deep sequence forecasters (`PyTorch Forecasting` / TFT / DeepAR) overfit severely on 5–50 `Batch`es, produce uncalibrated intervals under distribution shift, and add PyTorch/GPU operational weight unjustified for a 6–9 person team. Defer deep time-series models to Tier 3 (`100+` `Batch`es, Phase 3+).
2. **Adopt a dataset-size-tiered analytics stack backed exclusively by MIT / BSD / Apache-2.0 libraries:**
   - **MVP (Months 1–4, CPU-only Python service, zero PyTorch dependency):** `scikit-learn` (BSD-3-Clause) + `SciPy` (BSD-3-Clause) + `statsmodels` (BSD-3-Clause) + `LightGBM` (MIT) + `MAPIE` v1.x (BSD-3-Clause) + `SHAP` (MIT) + `dtaidistance` (Apache-2.0) + `tslearn` (BSD-2-Clause) + `pydoe` (BSD-3-Clause).
   - **Phase 2–3 (Months 5–12, DoE/BO & scale-up):** Add `Ax` + `BoTorch` + `GPyTorch` (all MIT) — with `BayBE` (Apache-2.0) as a strong wet-lab-specialized alternative to evaluate in [#11](https://github.com/GenTpham/BioFermentation-AI/issues/11) — plus hybrid mechanistic-ML ODE models (`SciPy` `solve_ivp` + GPs).
3. **Critical maintenance finding (`pyDOE3` → `pydoe`):** `relf/pyDOE3` was officially **archived** (read-only) in May 2026; active maintenance returned to the primary [`pydoe/pydoe`](https://github.com/pydoe/pydoe) repository (BSD-3-Clause). Do **not** pin `pyDOE3` in new services.
4. **MVDA (`MPCA`/`MPLS`) build-vs-buy recommendation:** While `salvadorgarciamunoz/pyphi` (`pyphi-mvda`, MIT) provides authentic chemical-engineering batch MVDA, its small bus factor, opinionated plotting API, and optional Pyomo/IPOPT/NEOS solver hooks make it better suited as an offline validation benchmark than a core API dependency. Implement a clean, deterministic internal MVDA engine (~300 LOC) directly on `scikit-learn` (`PCA`, `PLSRegression`) + `SciPy` statistical limits ($T^2$ and SPE/$Q$-residual) returning structured JSON for Next.js visualizations and `Audit Trail` snapshots.
5. **Small-sample safety requires hard architectural guardrails:** Enforce Leave-One-Batch-Out / `GroupKFold(groups=batch_id)` validation (never random row splits across timestamps), conformalized intervals via `MAPIE` `CrossConformalRegressor` (Jackknife+/CV+, avoiding calibration split loss on 15–100 `Batch`es), and MPCA Hotelling's $T^2$ / SPE Out-of-Domain (OOD) gating before emitting any `AI Proposal`.

---

## 1. Domain & Statistical Constraints of R&D Fermentation Data

BioFermentation AI's ML engine must handle four structural realities that distinguish bioprocess R&D from generic web/retail forecasting ([Mowbray et al., 2021](https://doi.org/10.1016/j.bej.2021.108054); [Narayanan et al., 2019](https://doi.org/10.1002/bit.27097)):

1. **Dual-cadence, asymmetric data:** Continuous online `Telemetry` (pH, temperature, DO, RPM, aeration, feed rate at 1-second to 5-minute intervals) is paired with sparse, irregular offline `Lab Samples` (OD, dry cell weight / biomass, residual substrate, `Target Product` titer — typically only 5–15 timestamps per `Batch` with 2–24 hour analytical turnaround lag).
2. **Variable biological clocks (phase lag):** Identical `Strain` and media setpoints produce different lag-phase durations, exponential onset times, and total `Batch` lengths (e.g., 36h vs. 52h). Naive clock-time alignment compares exponential growth in one `Batch` against lag phase in another; trajectories must be synchronized via Dynamic Time Warping (DTW) or indicator variables (cumulative oxygen uptake / base addition / elapsed maturity) before comparison ([Kassidas, MacGregor, & Taylor, 1998](https://doi.org/10.1002/aic.690440412)).
3. **Strong collinearity & small $N$, large $P$:** Unfolding `Telemetry` across $J$ sensors and $K$ aligned time points yields $J \times K \gg I$ features when a lab only has $I = 5\text{–}50$ `Batch`es for a `(Strain, Target Product)` pair. Latent-variable projection (MPCA/MPLS), low-dimensional Gaussian Processes, and engineered phase-level features outperform high-capacity learners in this regime ([Nomikos & MacGregor, 1994](https://doi.org/10.1002/aic.690400809); [Nomikos & MacGregor, 1995b](https://doi.org/10.1016/0169-7439(95)00043-7)).
4. **High cost of confident errors:** A hallucinated or overconfident setpoint recommendation wastes 3–14 days of bioreactor time, expensive media, and `Strain` stock. Every forecast or `Experiment` plan must carry calibrated uncertainty intervals, OOD distance checks, human-interpretable drivers, and `Domain Reviewer` approval recorded in the `Audit Trail`.

---

## 2. Candidate Library Evaluation Matrix

All licenses, maintenance signals, and capabilities below were verified against primary GitHub repositories, official documentation, and PyPI/conda-forge releases.

| Library | Category | Primary Source | License | Maintenance & Maturity | Small-Data Suitability (`5–50` `Batch`es) | Uncertainty Quantification | Recommendation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`scikit-learn`** (`1.6+`) | Core ML, PCA/PLS, Ridge, Exact GP | [github.com/scikit-learn/scikit-learn](https://github.com/scikit-learn/scikit-learn) | **BSD-3-Clause** | Active, gold-standard production maturity | **High** (`PLSRegression`, `PCA`, `Ridge`, `GaussianProcessRegressor`) | Native GP posterior std (`return_std=True`); pairs with `MAPIE` | **MVP Core** |
| **`SciPy`** (`1.13+`) | Statistical limits, QMC DoE, ODE solvers | [docs.scipy.org](https://docs.scipy.org/doc/scipy/reference/stats.qmc.html) | **BSD-3-Clause** | Active, foundational scientific Python core | **High** (`stats.qmc` Sobol/LHS; `F`/`chi2` limits; `solve_ivp` ODEs) | Parametric $t$/$F$/$\chi^2$ intervals | **MVP Core** |
| **`statsmodels`** (`0.15+`) | Classical RSM, OLS, ANOVA, SARIMAX | [github.com/statsmodels/statsmodels](https://github.com/statsmodels/statsmodels) | **BSD-3-Clause** | Active, mature statistical inference stack | **High** (exact $p$-values, Type I/II/III ANOVA, quadratic RSM surfaces) | Analytical mean CI & observation PI (`get_prediction().summary_frame()`) | **MVP Core** |
| **`LightGBM`** (`4.x/5.x`) | Gradient-boosted trees on phase features | [github.com/microsoft/LightGBM](https://github.com/microsoft/LightGBM) | **MIT** | Active, production-hardened C++ core | **Medium** (strong for `15–100+` `Batch`es when regularized via `min_data_in_leaf` / `max_depth`; **avoid `< 15`**) | Native pinball loss (`objective="quantile"`, `alpha`); calibrate via `MAPIE` CQR | **MVP (Tier 2 gated)** |
| **`MAPIE`** (`v1.6+`) | Conformal prediction (distribution-free UQ) | [github.com/scikit-learn-contrib/MAPIE](https://github.com/scikit-learn-contrib/MAPIE) | **BSD-3-Clause** | Active (`scikit-learn-contrib`; v1.x modular API) | **High** (`CrossConformalRegressor` Jackknife+/CV+ reuses all `Batch`es; `TimeSeriesRegressor` EnbPI/ACI handles drift) | **Primary UQ engine** — finite-sample coverage guarantees ($1 - \alpha$) | **MVP Core** |
| **`SHAP`** (`0.54+`) | Feature attribution & root-cause explanation | [github.com/shap/shap](https://github.com/shap/shap) | **MIT** | Active, standard XAI library | **Medium** (`LinearExplainer` for PLS/RSM, `TreeExplainer` for LightGBM; requires correlated-feature care) | N/A (attribution only; explain point + interval width drivers) | **MVP Core** |
| **`dtaidistance`** (`v2.5+`) | Fast C/OpenMP univariate & multivariate DTW | [github.com/wannesm/dtaidistance](https://github.com/wannesm/dtaidistance) | **Apache-2.0** | Active (KU Leuven DTAI), C/Cython speed | **High** (works from `2+` `Batch`es; supports `dtw_ndim` multivariate `Telemetry` alignment) | Distance & warping-path deviation score | **MVP Core** |
| **`tslearn`** (`v0.10+`) | DTW Barycenter Averaging (DBA), Soft-DTW | [github.com/tslearn-team/tslearn](https://github.com/tslearn-team/tslearn) | **BSD-2-Clause** | Active, `scikit-learn`-compatible | **High** (`dtw_barycenter_averaging` builds Golden `Batch` reference curve from `3+` good `Batch`es) | Empirical percentile/$\pm k\sigma$ golden envelope after DBA alignment | **MVP Core** |
| **`pydoe`** (supersedes **`pyDOE3`**) | Classical DoE matrix generation | [github.com/pydoe/pydoe](https://github.com/pydoe/pydoe) | **BSD-3-Clause** | **Active** (`relf/pyDOE3` archived May 2026; consolidated into `pydoe/pydoe`) | **High** (Plackett-Burman, Fractional Factorial, Box-Behnken, CCD, algorithmic D-optimal) | N/A (design generator; pair with `statsmodels` for inference) | **MVP Core (use `pydoe`, NOT `pyDOE3`)** |
| **`pyphi-mvda`** (`v6.0`) | Chemical/bioprocess MPCA & MPLS toolbox | [github.com/salvadorgarciamunoz/pyphi](https://github.com/salvadorgarciamunoz/pyphi) | **MIT** | Active (single primary maintainer, Eli Lilly/pharma roots) | **High** (purpose-built `pyphi.batch`, VIP, $T^2$, SPE, OPLS) | Hotelling's $T^2$ & SPE limits | **Offline Benchmark Only** (build thin internal MVDA on `sklearn`/`scipy`) |
| **`BoTorch`** (`v0.18+`) + **`GPyTorch`** (`v1.x`) | Research/production GP & Bayesian Optimization engine | [github.com/meta-pytorch/botorch](https://github.com/meta-pytorch/botorch) / [cornellius-gp/gpytorch](https://github.com/cornellius-gp/gpytorch) | **MIT** | Very active (Meta PyTorch ecosystem) | **Very High** (Exact GPs, multi-task GPs, parallel `qLogNEI` / `qNEHVI` multi-objective acquisition) | Full Bayesian GP posterior mean + covariance | **Phase 2 Core (under `Ax`)** |
| **`Ax`** (`ax-platform` `v1.3+`) | High-level BO & adaptive `Experiment` platform | [github.com/facebook/Ax](https://github.com/facebook/Ax) | **MIT** | Very active (Meta), wraps `BoTorch` cleanly | **Very High** (Sobol warm-start → GP BO; ask-tell `Client`; outcome constraints; parallel `Batch`es) | Full GP posterior + Pareto frontier uncertainty | **Phase 2 Primary BO Layer** |
| **`BayBE`** (`v0.15+`) | Wet-lab chemistry/bioprocess BO & DoE backend | [github.com/emdgroup/baybe](https://github.com/emdgroup/baybe) | **Apache-2.0** | Active (Merck KGaA / EMD Group), typed & serializable | **Very High** (mixed continuous/categorical, cardinality/mixture constraints, cross-`Experiment` transfer learning, BoTorch backend) | GP posterior + desirability/Pareto scoring | **Phase 2 Candidate** (evaluate vs. `Ax` in [#11](https://github.com/GenTpham/BioFermentation-AI/issues/11)) |
| **`Optuna`** (`v5.1+`) | Ask-and-tell HPO & lightweight BO (`GPSampler`) | [github.com/optuna/optuna](https://github.com/optuna/optuna) | **MIT** | Very active (Preferred Networks) | **Medium–High** (native `GPSampler` supports constrained LogEHVI; `TPESampler` needs more evaluations than GP) | GP surrogate internally (less customizable posterior exposure than `Ax`/`BoTorch`) | **Internal ML HPO** (secondary option for lightweight BO) |
| **`PyTorch Forecasting`** (`v1.6+` / `v2` beta) | Deep learning time-series (TFT, DeepAR, N-HiTS) | [github.com/sktime/pytorch-forecasting](https://github.com/sktime/pytorch-forecasting) | **MIT** | Active (migrated from `jdb78` to `sktime` org) | **Low** (data-hungry; severe overfitting & high compute footprint on `< 100` `Batch`es) | QuantileLoss / parametric distribution heads | **Defer to Phase 3+ (`100+` `Batch`es)** |
| **`Darts`** (`unit8co/darts`) | Unified classical + ML + neural time-series API | [github.com/unit8co/darts](https://github.com/unit8co/darts) | **Apache-2.0** | Active (Unit8) | **Medium** (good classical baselines like ARIMA/Kalman, but built for regular continuous series rather than multi-`Batch` irregular `Lab Samples`) | Probabilistic sampling & quantile regression | **Optional / Not Primary** (overkill vs. dedicated batch-unfolding pipeline) |

> **License Audit Result:** Every recommended library uses **MIT**, **BSD-2-Clause**, **BSD-3-Clause**, or **Apache-2.0** — 100% compatible with commercial SaaS and On-Premise distribution. *(Watch-out: avoid the unrelated neuroscience package `wmayner/pyphi`, which is GPLv3; the MVDA toolbox is `pyphi-mvda` / `salvadorgarciamunoz/pyphi` under MIT.)*

---

## 3. Deep Dive by Analytical Capability

### 3.1 Biomass, Substrate, & `Target Product` Titer Forecasting + Uncertainty Quantification

Bioprocess forecasting spans two distinct tasks:
1. **End-of-`Batch` / Horizon Forecasting (Soft Sensor):** Predict biomass, residual substrate, or `Target Product` titer at $t + \Delta t$ or harvest time $t_{\text{end}}$ from initial conditions, `Telemetry` trajectories up to time $t$, and any completed `Lab Samples` up to $t$.
2. **Uncertainty Quantification (UQ):** Provide calibrated prediction intervals (e.g., 80% and 95% confidence levels) so `Domain Reviewers` can see when a forecast is trustworthy versus extrapolating.

**Primary-source library findings:**
- **`scikit-learn` (`PLSRegression`, `Ridge`, `GaussianProcessRegressor`)**: [BSD-3-Clause](https://github.com/scikit-learn/scikit-learn). `PLSRegression` handles severe sensor collinearity (`pH`, `DO`, `RPM`, `aeration` move together) even when features exceed `Batch` count. `GaussianProcessRegressor` (with Matérn $\nu=3/2$ or $\nu=5/2$ + `WhiteKernel` measurement noise) naturally widens its posterior variance $\sigma(x)$ far from observed training `Batch`es — a crucial safety property for R&D exploration ([Mowbray et al., 2021](https://doi.org/10.1016/j.bej.2021.108054)).
- **`LightGBM`**: [MIT](https://github.com/microsoft/LightGBM). Supports pinball-loss quantile regression (`objective="quantile"`, `alpha` parameter) and strict leaf regularization (`min_data_in_leaf` / `min_child_samples`, `max_depth`). However, tree models **cannot extrapolate** beyond historical target bounds and overfit tiny datasets; therefore LightGBM must be gated to `>= 15` `Batch`es and applied to engineered biological/phase features (lag duration, max specific oxygen uptake proxy, cumulative feed, integrated pH/DO deviation, latest `Lab Sample` slope) rather than raw high-frequency timestamps.
- **`MAPIE` v1.x**: [BSD-3-Clause](https://github.com/scikit-learn-contrib/MAPIE). Following its v1.0 modular redesign ([MAPIE docs](https://mapie.readthedocs.io/)), MAPIE provides distribution-free, finite-sample prediction intervals wrapping any `scikit-learn` / `LightGBM` estimator:
  - **`CrossConformalRegressor` (Jackknife+ / CV+):** The decisive win for `15–100` `Batch`es. Standard split conformal (`SplitConformalRegressor`) wastes 20–30% of scarce `Batch`es on a held-out calibration set; CV+/Jackknife+ computes conformity scores across out-of-fold `Batch` residuals while training on nearly all `Batch`es.
  - **`ConformalizedQuantileRegressor` (CQR):** Wraps LightGBM quantile models (`alpha=0.1, 0.9`) to produce heteroscedastic (input-adaptive) intervals with guaranteed marginal coverage.
  - **`TimeSeriesRegressor` (EnbPI / ACI):** Uses `BlockBootstrap` and `.update()` to adapt intervals online when a `Strain` drifts over sequential `Batch`es or sensor calibration shifts.
- **`PyTorch Forecasting` (`sktime/pytorch-forecasting`)**: [MIT](https://github.com/sktime/pytorch-forecasting). Actively maintained under `sktime` (stable `v1.x`, experimental `v2` beta). While Temporal Fusion Transformer (TFT) handles known future inputs (like scheduled feed profiles) and static covariates (`Strain`, reactor volume), it requires hundreds of diverse `Batch` trajectories to beat regularized PLS/GP/LightGBM and pulls in PyTorch + Lightning. Defer to Phase 3+.

---

### 3.2 Batch Alignment, Golden-Batch Comparison, & Deviation Root-Cause Analysis

Fermentation engineers routinely ask: *"How does my current `Batch` compare to our top 3 Golden `Batch`es, when did it start drifting, and which `Telemetry` variable caused the yield drop?"*

**Peer-reviewed methodology & library mapping:**
1. **Trajectory Synchronization via DTW ([Kassidas, MacGregor, & Taylor, 1998](https://doi.org/10.1002/aic.690440412)):**
   - **`dtaidistance` (Apache-2.0)** provides C/Cython + OpenMP accelerated univariate and multivariate DTW (`dtaidistance.dtw_ndim`) with warping-window constraints (Sakoe-Chiba band) so alignment cannot warp across unrelated biological phases ([github.com/wannesm/dtaidistance](https://github.com/wannesm/dtaidistance)).
   - **`tslearn` (BSD-2-Clause)** provides **DTW Barycenter Averaging (`DBA`)** (`tslearn.barycenters.dtw_barycenter_averaging`) to compute a consensus "Golden `Batch`" reference trajectory from 3–10 `Domain Reviewer`-selected top-performing `Batch`es, along with warped pointwise mean $\pm 2\sigma$ / $\pm 3\sigma$ or interquartile golden corridors ([github.com/tslearn-team/tslearn](https://github.com/tslearn-team/tslearn)).
   - **Real-time (in-progress `Batch`) caveat:** Full-length DTW requires a completed `Batch`. For an in-progress `Batch`, align either via **indicator-variable interpolation** (aligning on cumulative feed volume, cumulative base added, or cumulative $\text{O}_2$ uptake) or **open-end / prefix DTW** against the Golden `Batch` prefix.
2. **Multivariate Statistical Process Control (MPCA / MPLS) ([Nomikos & MacGregor, 1994](https://doi.org/10.1002/aic.690400809); [1995a](https://doi.org/10.1080/00401706.1995.10485888); [1995b](https://doi.org/10.1016/0169-7439(95)00043-7)):**
   - Unfold the 3D synchronized `Telemetry` tensor ($I$ `Batch`es $\times$ $J$ sensors $\times$ $K$ aligned steps) batch-wise ($I \times JK$) or observation-wise ($IK \times J$), auto-scale each `(sensor, step)` column, and fit PCA/PLS.
   - Compute two orthogonal health charts per `Batch` (and per timestamp):
     - **Hotelling's $T^2$** (variation *within* the normal latent subspace — e.g., unusually fast growth or strong agitation within expected correlation structure) with $F$-distribution upper control limits (95% / 99%).
     - **SPE / $Q$-residual** (variation *orthogonal* to the normal model — e.g., broken DO probe, contamination, cooling failure breaking normal sensor correlations) with Jackson-Mudholkar / $\chi^2$ control limits.
   - **Deviation Root-Cause via Contribution Plots:** Decompose any $T^2$ or SPE spike back into per-sensor, per-phase contributions — immediately telling the fermentation scientist *"DO dropped 3.4$\sigma$ below Golden `Batch` at 14h–18h while agitation hit ceiling, driving 68% of the SPE alarm."*
   - **Library Choice:** Build this directly on `scikit-learn` (`PCA`, `PLSRegression`) + `SciPy` (`scipy.stats.f`, `scipy.stats.chi2`) as a small, deterministic, fully unit-tested internal module (`~300 LOC`), validated against **`pyphi-mvda`** ([MIT](https://github.com/salvadorgarciamunoz/pyphi)) during development. This keeps our production backend headless, strictly typed, and free of `pyphi`'s interactive plotting / Pyomo/IPOPT/NEOS couplings.
3. **Model-Level Root-Cause Attribution (`SHAP`):**
   - **`SHAP` (MIT)** ([github.com/shap/shap](https://github.com/shap/shap)) complements MPCA contribution plots by explaining *predicted outcome impact* (e.g., *"Why is final `Target Product` titer predicted 18% below target?"*).
   - Use **`LinearExplainer`** (with correlation-aware intervention) for PLS/RSM models and **`TreeExplainer`** for LightGBM.
   - **Small-data caveat:** On `< 30` `Batch`es with correlated `Telemetry` features, raw `KernelExplainer` / interventional SHAP can produce unstable attributions. Always group correlated features by biological phase/sensor (or explain latent PLS/MPCA scores + variable loadings) and show MPCA contribution plots alongside SHAP in any root-cause `AI Proposal`.

---

### 3.3 Factor Analysis, Design of Experiments (DoE), & Bayesian Optimization (BO)

R&D fermentation labs follow a classic multi-stage optimization lifecycle:
1. **Screening (`6–15` factors → top `3–5`):** Media components (carbon source, nitrogen source, trace elements), pH, temperature, inoculum %, agitation.
2. **Response Surface Modeling (RSM):** Estimate curvature and two-way interactions around promising settings (`3–5` factors, `15–30` `Batch`es).
3. **Iterative Closed-Budget Optimization (Bayesian Optimization):** Maximize `Target Product` titer while simultaneously minimizing media cost or byproduct formation (`Multi-Objective`) under physical/safety constraints (e.g., max viscosity, minimum DO, osmotic limit), running `q = 4–8` parallel shake flasks or bioreactors per `Experiment` wave ([Narayanan et al., 2025](https://doi.org/10.1038/s41467-025-61113-5)).

**Primary-source library findings:**
- **Classical DoE (`pydoe` + `SciPy` + `statsmodels`) — MVP:**
  - **`pydoe`** ([github.com/pydoe/pydoe](https://github.com/pydoe/pydoe), BSD-3-Clause; successor to the archived `relf/pyDOE3`): Generates Plackett-Burman (`pbdesign`), Fractional Factorial (`fracfact`), Box-Behnken (`bbdesign`), Central Composite (`ccdesign`), and algorithmic D-optimal (`optimal_design`) matrices.
  - **`scipy.stats.qmc`** ([BSD-3-Clause](https://docs.scipy.org/doc/scipy/reference/stats.qmc.html)): Generates space-filling `Sobol` and `LatinHypercube` initial designs for irregular/constrained operating boxes.
  - **`statsmodels`** ([BSD-3-Clause](https://github.com/statsmodels/statsmodels)): Fits quadratic RSM models (`formula.api.ols`), computes Type I/II/III ANOVA (`anova_lm`), lack-of-fit tests, Pareto standardized effect plots, and exact observation prediction intervals (`get_prediction().summary_frame()`).
- **Bayesian Optimization (`Ax` + `BoTorch` vs. `BayBE` vs. `Optuna`) — Phase 2:**
  - **`Ax` (`ax-platform`) + `BoTorch` + `GPyTorch` (all MIT):** [github.com/facebook/Ax](https://github.com/facebook/Ax), [github.com/meta-pytorch/botorch](https://github.com/meta-pytorch/botorch), [github.com/cornellius-gp/gpytorch](https://github.com/cornellius-gp/gpytorch).
    - *Strengths:* Best-in-class mathematical rigor for wet-lab fermentation: Sobol warm-start automatically transitioning to Exact GP surrogates, parallel batch proposals (`q > 1` via `qLogNEI` and `qNEHVI`/`qLogNEHVI`), explicit outcome constraints (e.g., `acetate <= 2.0`), mixed continuous/choice parameters, and a clean ask-tell `Client` API (`get_next_trials()` → `Domain Reviewer` approval → wet-lab `Batch` execution → `complete_trial()`).
    - *Trade-off:* Pulls PyTorch + GPyTorch into the ML worker image (CPU inference is fast for `< 200` `Batch`es — seconds per proposal — so no GPU is needed for BO, only container image size increases).
  - **`BayBE` (Apache-2.0):** [github.com/emdgroup/baybe](https://github.com/emdgroup/baybe).
    - *Strengths:* Built by Merck KGaA specifically for industrial wet-lab DoE + BO on top of `BoTorch`. Native JSON serialization (clean Postgres/S3 persistence), seamless hybrid DoE-to-BO workflows, substance/categorical encodings (useful for media formulations / carbon sources), cardinality/mixture constraints (e.g., sum of media fractions $\le 100\%$), and built-in cross-`Experiment` transfer learning.
    - *Trade-off:* Smaller community than Meta's `Ax`; worth a 1-week head-to-head prototype against `Ax` during Phase 2 design ([#11](https://github.com/GenTpham/BioFermentation-AI/issues/11)).
  - **`Optuna` (MIT):** [github.com/optuna/optuna](https://github.com/optuna/optuna).
    - *Strengths:* Lightweight ask-and-tell (`Study.ask` / `Study.tell`), native `GPSampler` (with constrained LogEHVI since v4.4+, decoupling from heavy `BoTorchSampler` which moved to `optuna-integration`).
    - *Trade-off:* Primarily designed for ML hyperparameter tuning; less tailored to wet-lab mixture constraints, explicit GP posterior visualization for scientists, and `Experiment` state/constraint abstractions than `Ax` or `BayBE`. Recommended for **internal ML model hyperparameter tuning**, not as the primary scientist-facing fermentation BO engine.

---

## 4. Tiered Recommendation by Dataset Size

To prevent unreliable ML predictions when a Vietnamese R&D lab onboards with only a handful of historical `Batch`es, BioFermentation AI should **automatically gate model families by validated `Batch` count ($N$)** per `(Strain, Target Product)` group:

| Tier | Validated `Batch` Count ($N$) | Forecasting & Soft-Sensing | Batch Comparison & Anomaly Detection | Factor Analysis & DoE / BO | Uncertainty & Safety Gate |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Tier 1: Cold-Start** | **`N < 15`** (`N < 5`: analytics-only) | **`N < 5`:** Suppress ML point forecasts; display mechanistic/trend curves & historical ranges only.<br>**`5–14`:** Low-dimensional `PLSRegression` (1–2 components), `Ridge`, or `statsmodels` OLS/RSM on key `Experiment` factors. | **DTW alignment** (`dtaidistance`) + **DBA Golden `Batch` envelope** (`tslearn`, from `3+` good `Batch`es) + univariate $z$-score & early MPCA (`N >= 8`) with $T^2$ / SPE contribution plots. | **Classical DoE** (`pydoe`: Plackett-Burman, Fractional Factorial, CCD, Box-Behnken; `scipy.stats.qmc` Sobol/LHS) + **`statsmodels` ANOVA / RSM**. | Analytical prediction intervals (`statsmodels`) + mandatory **"Low Sample Size — Exploratory Only"** badge + strict `Domain Reviewer` sign-off. |
| **Tier 2: R&D Growth** | **`15 – 100`** | **Multi-way PLS (MPLS)** for mid-`Batch` trajectory soft-sensing + **Exact GP** (`scikit-learn` / `GPyTorch`) + regularized **`LightGBM`** (`min_data_in_leaf`, shallow depth) on phase-engineered features. | Full **MPCA** (`I × JK` unfolded `Telemetry`) with 95%/99% $T^2$ & SPE control charts, phase-level contribution plots, and **`SHAP`** (`LinearExplainer` / `TreeExplainer`) outcome root-cause explanations. | **Human-in-the-loop Bayesian Optimization** via **`Ax` + `BoTorch`** (or **`BayBE`**): parallel `Batch` proposals (`qLogNEI`), multi-objective Pareto (`qNEHVI`), and outcome/mixture constraints. | **`MAPIE` v1.x** `CrossConformalRegressor` (Jackknife+/CV+) & `ConformalizedQuantileRegressor` (CQR) for finite-sample 80%/95% coverage + MPCA $T^2$/SPE **OOD guard** + `TimeSeriesRegressor` (EnbPI) for drift. |
| **Tier 3: Pilot & Plant Scale** | **`100+`** (or multi-`Strain` / multi-scale) | **Hybrid Mechanistic + ML models** (`SciPy` `solve_ivp` mass-balance ODEs + GP/NN specific-rate surrogates, per [Narayanan et al., 2019](https://doi.org/10.1002/bit.27097)); **Multi-Task GPs** (`GPyTorch`) for 1L→50L→pilot transfer ([Hutter et al., 2021](https://doi.org/10.1002/bit.27907)); optional deep probabilistic forecasting (**`PyTorch Forecasting`** v1.x TFT/DeepAR). | Multi-phase / multi-scale MPCA & hierarchical anomaly detection across bioreactor scales; drift-aware **ACI** (`MAPIE`) alerting. | Transfer-learning BO across `Strain`s & scales (`BayBE` / multi-task `BoTorch` GP) + dynamic fed-batch feeding trajectory optimization. | Conformalized hybrid intervals + automated backtest coverage monitoring (`empirical coverage` vs. target $1 - \alpha$) logged in `Audit Trail`. |

---

## 5. Mandatory Anti-Hallucination & Small-Data ML Engineering Guardrails

These technical invariants directly support [#11](https://github.com/GenTpham/BioFermentation-AI/issues/11) and BioFermentation AI's safety architecture:

1. **Strict `Batch`-Level Cross-Validation (Zero Leakage):** All model selection, hyperparameter tuning, and `MAPIE` conformal calibration MUST split by `Batch` ID (**Leave-One-Batch-Out** for $N \le 25$; **5-fold `GroupKFold(groups=batch_id)`** for $N > 25$). Splitting rows across timestamps of the same `Batch` leaks `Telemetry` autocorrelation and produces illusory $R^2 > 0.99$ that collapses on unseen `Batch`es.
2. **Out-of-Domain (OOD) Gate Before Forecast Emission:** Every inference request first projects the incoming `Batch` into the trained MPCA space (and checks parameter bounds against historical `Experiment` ranges). If Hotelling's $T^2 > T^2_{0.99}$ or $\text{SPE} > \text{SPE}_{0.99}$, the ML service flags `ood_warning: true`, widens or suppresses point forecasts, and routes an anomaly diagnostic rather than a confident titer prediction.
3. **Asymmetric `Telemetry` + `Lab Sample` Alignment Pipeline:**
   - Never forward-fill sparse `Lab Samples` indefinitely without recording `time_since_last_sample` as an explicit feature.
   - Compute deterministic biological-phase features (lag phase duration, DO-drop inflection time, cumulative base/feed integral, rolling slopes, DTW distance to Golden `Batch`) rather than feeding raw unaligned sensor streams into tabular learners.
4. **Immutable `Audit Trail` Payload for Every `AI Proposal`:** Every forecast, deviation root-cause report, or DoE/BO `Experiment` design returned by the Python ML service must persist:
   - `model_artifact_hash` & library versions,
   - exact list of training `Batch` IDs and `Lab Sample` IDs (data provenance),
   - validation metric (`LOBO-RMSE`, `LOBO-MAE`, empirical conformal coverage),
   - OOD status (`T2`, `SPE`, `in_domain`),
   - target confidence level ($1 - \alpha$) and uncertainty bounds,
   - `Domain Reviewer` decision (`approved` / `rejected` / `modified`) with timestamp and rationale.

---

## 6. MVP (Months 1–4) vs. Phase 2–3 (Months 5–12) Rollout Split

Designed for a lean **6–9 person team** operating a single lightweight FastAPI/Python ML microservice alongside the Next.js web application:

### MVP (Months 1–4) — CPU-Only, Lightweight Container (~400 MB, No PyTorch)
- **Installed ML Stack:** `numpy`, `pandas`/`polars`, `scipy`, `scikit-learn`, `statsmodels`, `lightgbm`, `mapie` (v1.x), `shap`, `dtaidistance`, `tslearn`, `pydoe`.
- **Delivered Capabilities:**
  1. **Golden `Batch` Comparison & Alignment:** `dtaidistance` (`dtw_ndim`) + `tslearn` (`DBA`) golden reference corridors + time-warped overlay JSON for Next.js charts.
  2. **Basic Deviation & Root-Cause Analysis:** Internal MPCA engine (`scikit-learn` `PCA` + `SciPy` $T^2$/SPE limits + per-sensor contribution plots) + `SHAP` (`LinearExplainer`/`TreeExplainer`) drivers.
  3. **Tier-Gated Baseline Forecasting with Calibrated Intervals:** Hard `N < 5` suppression; `PLSRegression` / `GaussianProcessRegressor` for Tier 1 (`5–14` `Batch`es); regularized `LightGBM` + `MAPIE` `CrossConformalRegressor` (CV+/Jackknife+) for Tier 2 (`15+` `Batch`es); LOBO/GroupKFold validation + MPCA OOD gate.
  4. **Classical DoE & Factor Analysis:** `pydoe` (Plackett-Burman, Box-Behnken, CCD, Fractional Factorial) + `scipy.stats.qmc` + `statsmodels` ANOVA/RSM response surface & prediction intervals — emitted as structured `AI Proposals` for `Domain Reviewer` approval.

### Phase 2 (Months 5–8) — Adaptive Experimentation & Soft-Sensing Worker
- **Added Stack:** `ax-platform` + `botorch` + `gpytorch` (or `baybe`, pending decision in [#11](https://github.com/GenTpham/BioFermentation-AI/issues/11)) in a dedicated async ML worker container (CPU-feasible for `< 200` `Batch`es).
- **Delivered Capabilities:**
  1. **Human-in-the-loop Bayesian Optimization:** Multi-objective (`qNEHVI`/`qLogNEHVI`) + constrained (`outcome_constraints`, media mixture bounds) parallel `Batch` `Experiment` design via ask-tell loops gated by `Domain Reviewer` sign-off.
  2. **Mid-`Batch` Soft-Sensing (MPLS & Online EnbPI):** Real-time harvest titer forecasting updated sequentially as live `Telemetry` and intermediate `Lab Samples` arrive, with `MAPIE` `TimeSeriesRegressor` (EnbPI/ACI) drift adaptation.

### Phase 3 (Months 9–12+) — Scale-Up & Enterprise Data Regimes
- **Added Stack:** Hybrid mechanistic-ML module (`SciPy` `solve_ivp` Monod/Luedeking-Piret ODEs + `GPyTorch` rate models); optional `sktime/pytorch-forecasting` (v1.x) only for enterprise deployments exceeding `100+` aligned `Batch`es.
- **Delivered Capabilities:**
  1. **Cross-Scale Transfer Learning (1L → 50L → Pilot):** Multi-task Exact GPs (`GPyTorch`) and hybrid kinetic models sharing biological structure across reactor scales and `Strain` variants.
  2. **Fed-Batch Dynamic Feeding Optimization:** Trajectory-level optimization proposals grounded in hybrid kinetics + `Domain Reviewer` approval.

---

## 7. Open Decisions for Issue #11

This research resolves library maturity, licensing, and small-data methodology. Issue [#11](https://github.com/GenTpham/BioFermentation-AI/issues/11) should finalize:
1. **Exact Tier-1 threshold & UX policy:** Confirm whether ML forecasting unlocks at `N >= 5` (with strong "Exploratory" warning) or strictly at `N >= 10` `Batch`es, and define exact UI visual treatment when `ood_warning = true`.
2. **Phase 2 BO engine selection (`Ax`+`BoTorch` vs. `BayBE`):** Decide whether `Ax`'s broad Meta ecosystem or `BayBE`'s wet-lab chemistry/mixture constraints + native serialization better fits Vietnamese lab media-optimization workflows.
3. **In-progress `Batch` alignment signal:** Confirm default alignment axis for live `Batch`es (elapsed time vs. cumulative base/feed/DO indicator vs. prefix DTW) per bioreactor setup.

---

## 8. Primary Sources & Peer-Reviewed References

### Official Library Repositories & Documentation
1. **scikit-learn** (BSD-3-Clause): [https://github.com/scikit-learn/scikit-learn](https://github.com/scikit-learn/scikit-learn) | [https://scikit-learn.org/stable/](https://scikit-learn.org/stable/)
2. **SciPy (`scipy.stats.qmc`, `scipy.integrate`)** (BSD-3-Clause): [https://github.com/scipy/scipy](https://github.com/scipy/scipy) | [https://docs.scipy.org/doc/scipy/reference/stats.qmc.html](https://docs.scipy.org/doc/scipy/reference/stats.qmc.html)
3. **statsmodels** (BSD-3-Clause): [https://github.com/statsmodels/statsmodels](https://github.com/statsmodels/statsmodels) | [https://www.statsmodels.org/stable/](https://www.statsmodels.org/stable/)
4. **LightGBM** (MIT): [https://github.com/microsoft/LightGBM](https://github.com/microsoft/LightGBM) | [https://lightgbm.readthedocs.io/](https://lightgbm.readthedocs.io/)
5. **MAPIE** (BSD-3-Clause): [https://github.com/scikit-learn-contrib/MAPIE](https://github.com/scikit-learn-contrib/MAPIE) | [https://mapie.readthedocs.io/](https://mapie.readthedocs.io/)
6. **SHAP** (MIT): [https://github.com/shap/shap](https://github.com/shap/shap) | [https://shap.readthedocs.io/](https://shap.readthedocs.io/)
7. **dtaidistance** (Apache-2.0): [https://github.com/wannesm/dtaidistance](https://github.com/wannesm/dtaidistance) | [https://dtaidistance.readthedocs.io/](https://dtaidistance.readthedocs.io/)
8. **tslearn** (BSD-2-Clause): [https://github.com/tslearn-team/tslearn](https://github.com/tslearn-team/tslearn) | [https://tslearn.readthedocs.io/](https://tslearn.readthedocs.io/)
9. **pydoe** (BSD-3-Clause; successor to archived `relf/pyDOE3`): [https://github.com/pydoe/pydoe](https://github.com/pydoe/pydoe) | [https://pydoe.github.io/pydoe/](https://pydoe.github.io/pydoe/) | Archived notice: [https://github.com/relf/pyDOE3](https://github.com/relf/pyDOE3)
10. **pyphi-mvda** (MIT): [https://github.com/salvadorgarciamunoz/pyphi](https://github.com/salvadorgarciamunoz/pyphi)
11. **BoTorch** (MIT): [https://github.com/meta-pytorch/botorch](https://github.com/meta-pytorch/botorch) | [https://botorch.org/](https://botorch.org/)
12. **GPyTorch** (MIT): [https://github.com/cornellius-gp/gpytorch](https://github.com/cornellius-gp/gpytorch) | [https://docs.gpytorch.ai/](https://docs.gpytorch.ai/)
13. **Ax (`ax-platform`)** (MIT): [https://github.com/facebook/Ax](https://github.com/facebook/Ax) | [https://ax.dev/](https://ax.dev/)
14. **BayBE** (Apache-2.0): [https://github.com/emdgroup/baybe](https://github.com/emdgroup/baybe) | [https://emdgroup.github.io/baybe/](https://emdgroup.github.io/baybe/)
15. **Optuna** (MIT): [https://github.com/optuna/optuna](https://github.com/optuna/optuna) | [https://optuna.readthedocs.io/](https://optuna.readthedocs.io/)
16. **PyTorch Forecasting** (MIT): [https://github.com/sktime/pytorch-forecasting](https://github.com/sktime/pytorch-forecasting) | [https://pytorch-forecasting.readthedocs.io/](https://pytorch-forecasting.readthedocs.io/)
17. **Darts** (Apache-2.0): [https://github.com/unit8co/darts](https://github.com/unit8co/darts) | [https://unit8co.github.io/darts/](https://unit8co.github.io/darts/)

### Peer-Reviewed Bioprocess ML, MVDA, Alignment, & Bayesian Optimization Literature
18. Nomikos, P., & MacGregor, J. F. (1994). *Monitoring batch processes using multiway principal component analysis.* AIChE Journal, 40(8), 1361–1375. DOI: [10.1002/aic.690400809](https://doi.org/10.1002/aic.690400809)
19. Nomikos, P., & MacGregor, J. F. (1995a). *Multivariate SPC charts for monitoring batch processes.* Technometrics, 37(1), 41–59. DOI: [10.1080/00401706.1995.10485888](https://doi.org/10.1080/00401706.1995.10485888)
20. Nomikos, P., & MacGregor, J. F. (1995b). *Multi-way partial least squares in monitoring batch processes.* Chemometrics and Intelligent Laboratory Systems, 30(1), 97–108. DOI: [10.1016/0169-7439(95)00043-7](https://doi.org/10.1016/0169-7439(95)00043-7)
21. Kassidas, A., MacGregor, J. F., & Taylor, P. A. (1998). *Synchronization of batch trajectories using dynamic time warping.* AIChE Journal, 44(4), 864–875. DOI: [10.1002/aic.690440412](https://doi.org/10.1002/aic.690440412)
22. Narayanan, H., Sokolov, M., Morbidelli, M., & Butté, A. (2019). *A new generation of predictive models: The added value of hybrid models for manufacturing processes of therapeutic proteins.* Biotechnology and Bioengineering, 116(10), 2540–2549. DOI: [10.1002/bit.27097](https://doi.org/10.1002/bit.27097)
23. Mowbray, M., Savage, T., Wu, C., Song, Z., Cho, B. A., Del Rio-Chanona, E. A., & Zhang, D. (2021). *Machine learning for biochemical engineering: A review.* Biochemical Engineering Journal, 172, 108054. DOI: [10.1016/j.bej.2021.108054](https://doi.org/10.1016/j.bej.2021.108054)
24. Hutter, C., von Stosch, M., Cruz Bournazou, M. N., & Butté, A. (2021). *Knowledge transfer across cell lines using hybrid Gaussian process models with entity embedding vectors.* Biotechnology and Bioengineering, 118(11), 4389–4401. DOI: [10.1002/bit.27907](https://doi.org/10.1002/bit.27907)
25. Narayanan, H., et al. (2025). *Accelerating cell culture media development using Bayesian optimization-based iterative experimental design.* Nature Communications. DOI: [10.1038/s41467-025-61113-5](https://doi.org/10.1038/s41467-025-61113-5)
