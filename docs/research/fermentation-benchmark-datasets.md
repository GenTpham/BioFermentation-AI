# Benchmark & Demo Fermentation Datasets and Physics-Grounded Synthetic Data Generators

**Ticket:** [GenTpham/BioFermentation-AI#15](https://github.com/GenTpham/BioFermentation-AI/issues/15) (Parent Map: [#2](https://github.com/GenTpham/BioFermentation-AI/issues/2))  
**Scope:** Scientifically valid, permissively licensed public fermentation datasets (industrial/pilot benchmarks, real wet-lab microbial R&D repositories, and classical DoE/RSM media optimization matrices) plus a physics-grounded mechanistic synthetic generator (`bioferm_synth`) mapped directly to BioFermentation AI's domain model (`CONTEXT.md`), Canonical Parameter Registry (`ADR-0001`), and small-sample tiered ML / Out-of-Domain (OOD) guardrails (`ADR-0006`).  
**Domain Constraints:** Liquid batch and fed-batch fermentation in Vietnamese R&D laboratories (shake flasks, 0.5 L–50 L benchtop/pilot `Vessel`s scaling toward industrial plant); dual-cadence continuous `Telemetry` paired with sparse, irregular offline `Lab Sample`s; strict per-`Lab` `Model Cohort` isolation; commercial-friendly permissive licenses (CC0, CC BY 4.0, MIT, BSD, Apache-2.0) compatible with SaaS and On-Premise distribution; **zero fabricated biological claims** in customer demos.

---

## Executive Summary

1. **No single public dataset covers all MVP needs — adopt a 4-part hybrid benchmark & demo suite:**
   - **Industrial / MVDA & Tier 2 Stress Benchmark:** **IndPenSim 100-Batch Dataset** ([`10.17632/pdnjz7zz5x.1`](https://doi.org/10.17632/pdnjz7zz5x.1), **CC BY 4.0**) — 100 industrial fed-batch *Penicillium chrysogenum* `Batch`es (90 normal across 3 control regimes + **10 labeled fault `Batch`es 91–100**), 0.2 h online `Telemetry` + sparse offline `Lab Sample`s. Strip the 2,199 Raman columns for MVP to obtain a compact ~39-column process benchmark that thoroughly tests Tier 2 (`15+`) `LightGBM` + `MAPIE` CV+ + `SHAP` and `Golden Batch Envelope` MPCA $T^2$/SPE OOD suppression.
   - **Real Wet-Lab Multi-Batch Benchmark:** **Uhlendorff et al. (2026) Yeast Bioreactor Cultivations** ([`10.5281/zenodo.19690248`](https://doi.org/10.5281/zenodo.19690248), **CC BY 4.0**) — **52 real controlled bioreactor `Batch`es** (48 at `0.7 L` benchtop + 4 at `10 L` pilot; *S. cerevisiae* & *S. pastorianus*; 30 inline `Telemetry` channels @ 30 s + 13 offline `Lab Sample`s) preserving real sensor noise, missingness, and process interruptions — paired with **TU Berlin KIWI-biolab *E. coli* Fed-Batch Repositories** ([Kemmer et al., 2024](https://doi.org/10.3390/bioengineering11020107), 39 mini-bioreactor recombinant *E. coli* BL21(DE3) runs; [Schröder-Kleeberg et al., 2025](https://doi.org/10.3390/bioengineering12101081), 1 L & 10 mL *E. coli* K-12 yeast-extract runs, **CC BY 4.0**) and **IBISBA / Bioindustry 4.0** Sartorius BioPAT MFCS 5 L *E. coli* exports.
   - **Classical DoE / Media Optimization Suite:** Four verified **CC BY 4.0** public matrices covering every MVP `pydoe` + `statsmodels` design class: **Central Composite Design** ([*Bacillus amyloliquefaciens* KW8 on cassava pulp](https://doi.org/10.17632/d92txwtn38.1), 30 runs — directly resonant with Vietnamese agro-biotech!), **Box-Behnken Design** ([Sugarcane press-mud bioethanol](https://doi.org/10.17632/wgv5w62yjk.2)), **Sequential Plackett-Burman + CCD** ([*Aspergillus candidus* L-asparaginase](https://doi.org/10.17632/bdhc5xcb6h.3)), and **High-Dimensional 6-Factor CCD** ([*Aspergillus niger* citric acid](https://doi.org/10.1016/j.dib.2017.03.049), 86 runs).
   - **Vietnamese Beachhead Demo Suite (`bioferm_synth`):** Public multi-batch bioreactor SCADA time-series datasets for *Bacillus subtilis* industrial enzymes and *Lactobacillus*/*Lactiplantibacillus* probiotics are **virtually absent** from open repositories (public records are overwhelmingly omics or endpoint DoE tables). To demo realistic Vietnamese benchtop R&D workflows without fabricating empirical biological claims, build a lightweight, deterministic **~500 LOC `SciPy` `solve_ivp` (BSD-3-Clause)** mechanistic generator (`bioferm_synth`) producing dual-cadence `Telemetry`, sparse noisy `Lab Sample`s, `Batch Event`s, and injected `contamination`/`sensor_fault`/`process_deviation` runs — **permanently tagged as `SYNTHETIC DEMO DATA`** in Postgres, `Audit Trail`, `Evidence Snapshot`s, and Vietnamese/English UI banners.
2. **Critical licensing & dependency traps identified and avoided:**
   - **Do NOT bundle `PenSim v2.0` (IIT)**, **ScienceDB `10.57760/sciencedb.09533`**, or **`goelanmol124/IndPenSim_Python`**: none carry verified commercial-permissive open licenses (academic terms, proprietary platform agreement, or missing `LICENSE` file). Use **IndPenSim Mendeley `10.17632/pdnjz7zz5x.1` (CC BY 4.0)** and, if Python reference simulation is ever needed, **`Mohan-Zhang-u/PenSimPy` (MIT)**.
   - **Do NOT bundle `pyFOOMB` in commercial On-Premise images:** although `pyFOOMB` itself is MIT-licensed, its mandatory ODE solver backend **`Assimulo` is LGPL-3.0**, creating dynamic-relinking obligations and C/SUNDIALS build friction. Pure `SciPy` `solve_ivp` (BSD-3-Clause) is already inside `worker-ml` with zero LGPL exposure.

---

## 1. Master Inventory of Verified Public Datasets & Simulators

Every dataset and simulator below was verified against primary repositories (Mendeley Data, Zenodo, Figshare, GitHub, TU Berlin GitLab, IBISBA Hub, peer-reviewed DOIs). Licenses marked **Unverified / Ambiguous** are explicitly excluded from commercial bundling.

| ID | Dataset / Resource | Primary Repository & DOI | Verified License | Organism / `Target Product` | Mode & `Vessel` Scale | `Batch` Count & Faults | `Telemetry` & `Lab Sample` Profile | Recommended Role |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **A1** | **IndPenSim 100-Batch Benchmark** (Goldrick et al., 2019) | [Mendeley Data](https://data.mendeley.com/datasets/pdnjz7zz5x/1) · [`10.17632/pdnjz7zz5x.1`](https://doi.org/10.17632/pdnjz7zz5x.1) | **CC BY 4.0** | *Penicillium chrysogenum* / Penicillin | Fed-batch · `100,000 L` industrial (mechanistic sim) | **100 `Batch`es** (1–30 recipe, 31–60 operator, 61–90 Raman APC, **91–100 faults**) | 0.2 h (12 min) online (~35 process cols + 2,199 Raman); sparse offline (`P`, `PAA`, `NH3`, `X`, `Visc`) | **Primary CI ML / MVDA / OOD Benchmark** & Enterprise Scale-Up Demo |
| **A2** | **PenSim v2.0** (Birol, Ündey, & Çinar, 2002) | Paper [`10.1016/S0098-1354(02)00127-8`](https://doi.org/10.1016/S0098-1354(02)00127-8) (IIT simulator) | **Academic / Non-OSI (Unverified)** | *P. chrysogenum* / Penicillin | Fed-batch · `100 L` pilot (sim) | Generator (user-defined) | ~17 online/state channels; configurable faults | **Reject / Avoid bundling** (superseded by A1 CC BY 4.0) |
| **A3** | **ScienceDB PenSim Dataset** (Li) | [ScienceDB](https://doi.org/10.57760/sciencedb.09533) · [`10.57760/sciencedb.09533`](https://doi.org/10.57760/sciencedb.09533) | **Platform Terms (Ambiguous)** | *P. chrysogenum* / Penicillin | Fed-batch (PenSim 2.0 derived) | Multi-batch simulated | PenSim v2.0 variables | **Reject / Avoid bundling** |
| **A4** | **`Mohan-Zhang-u/PenSimPy`** | [GitHub](https://github.com/Mohan-Zhang-u/PenSimPy) | **MIT** | *P. chrysogenum* / Penicillin | Fed-batch · `100,000 L` (Python sim) | Generator | IndPenSim-derived state trajectories | **Optional CI reference** |
| **A5** | **`goelanmol124/IndPenSim_Python`** | [GitHub](https://github.com/goelanmol124/IndPenSim_Python) | **No License File (All Rights Reserved)** | *P. chrysogenum* / Penicillin | Fed-batch · `100,000 L` (Python sim) | Generator | IndPenSim V2 port | **Reject / Do NOT use or copy** |
| **B1** | **Yeast Bioreactor Cultivations** (Uhlendorff et al., 2026) | [Zenodo](https://doi.org/10.5281/zenodo.19690248) · [`10.5281/zenodo.19690248`](https://doi.org/10.5281/zenodo.19690248) | **CC BY 4.0** *(verify exact tag on download)* | *S. cerevisiae* & *S. pastorianus* / Biomass & Ethanol (wort) | Batch / controlled bioreactor · **`0.7 L` (48 runs) + `10 L` (4 runs)** | **52 real `Batch`es**; preserves real sensor failures, outliers, missingness & interruptions | **30 inline** @ 30 s (`pH`, `T`, `DO`, inline `OD`, RPM, gas, acid/base) + **13 offline** (up to 3×/day: glucose, ethanol, HPLC, DCW); raw `.xlsx` + aligned `.csv` | **Primary Real Wet-Lab Multi-Batch Benchmark** (cohorts, messy ingestion, Tier 1/2, MVDA) |
| **B2** | **TU Berlin *E. coli* BL21(DE3) Enzymatic Fed-Batch** (Kemmer et al., 2024) | [TU Berlin GitLab](https://git.tu-berlin.de/bvt-htbd/public/kemmer_2022_enzymatic-feed) · Paper [`10.3390/bioengineering11020107`](https://doi.org/10.3390/bioengineering11020107) | **CC BY 4.0** | *E. coli* BL21(DE3) / Recombinant ELP-eGFP (IPTG-induced) | Fed-batch (enzymatic glucose release) · **mL-scale robotic MBR** | **39 MBR `Batch`es** (+ 24 kinetic hydrolysis runs + cell-free controls) | Glucose, dextrin, acetate, OD/biomass, pH, NH3 base/acid boluses, T, volume balance | **Real *E. coli* Recombinant Fed-Batch & `Batch Event` (Induction) Benchmark** |
| **B3** | **TU Berlin *E. coli* K-12 Yeast Extract Media** (Schröder-Kleeberg et al., 2025) | [TU Berlin GitLab](https://git.tu-berlin.de/bvt-htbd/public/schroeder-kleeberg_2024_ye_model) · Paper [`10.3390/bioengineering12101081`](https://doi.org/10.3390/bioengineering12101081) | **CC BY 4.0** | *E. coli* K-12 / Biomass (5 commercial yeast extracts) | Batch & Fed-batch · **`10 mL` micro + `1 L` benchtop bioreactor** | Multi-condition runs across 5 `Media Formulation`s (pH 6.8, 30 °C) | Online `DOT`, offline `OD600`, glucose (YSI 2900), acetate (IC) | **Benchtop `1 L` *E. coli* Overflow & `Media Formulation` Benchmark** |
| **B4** | **EU Bioindustry 4.0 / IBISBA Knowledge Hub** | [IBISBA Hub](https://hub.ibisba.eu/) (Horizon Europe 101094287) | **CC BY 4.0** *(verify per-assay file badge)* | *E. coli* WK6 / Nanobody VHH; *K. phaffii* (*P. pastoris*) / Trastuzumab mAb | Fed-batch · **BioLectorXT (32 runs) & `5 L` Sartorius BioPAT MFCS** | Multi-run SCADA & screening campaigns | Native Sartorius BioPAT MFCS exports + offline assays + off-gas / methanol profiles | **`Mapping Profile` (Sartorius MFCS) Validation & *P. pastoris* Reference** |
| **B5** | **dAMN Growth Dynamics** (`brsynth/dAMN-main-release`) | [Zenodo](https://doi.org/10.5281/zenodo.17908125) · [`10.5281/zenodo.17908125`](https://doi.org/10.5281/zenodo.17908125) · [GitHub](https://github.com/brsynth/dAMN-main-release) | **MIT** | *E. coli* & *P. putida* / Biomass | Batch · Microtiter / flask combinatorial media | Multi-condition media growth curves | Initial media table + OD / biomass + extracellular metabolites | **CI Fixture for `Media Formulation` ↔ Growth Curve Schema** |
| **B6** | ***P. pastoris* X33 & *S. cerevisiae* Fed-Batch Comparison** (Tran-Van) | [Figshare](https://doi.org/10.6084/m9.figshare.4762642) · [`10.6084/m9.figshare.4762642`](https://doi.org/10.6084/m9.figshare.4762642) | **CC BY 4.0** | *P. pastoris* X33 & *S. cerevisiae* BY4742 / hGM-CSF | Fed-batch (Vietnamese academic reference) | Small comparison (`N < 5`) | Offline `Lab Sample` profiles | **CI Fixture for `N < 5` ML-Disabled Tier & Sparse-Only Ingestion** |
| **C1** | ***B. amyloliquefaciens* KW8 Cassava Pulp EPS (CCD)** (Sutthi et al., 2025) | [Mendeley Data](https://data.mendeley.com/datasets/d92txwtn38/1) · [`10.17632/d92txwtn38.1`](https://doi.org/10.17632/d92txwtn38.1) · [`10.1016/j.dib.2025.111994`](https://doi.org/10.1016/j.dib.2025.111994) | **CC BY 4.0** | *Bacillus amyloliquefaciens* KW8 / Antioxidant EPS | Batch shake-flask DoE (cassava pulp + yeast extract) | **30 CCD runs** (16 factorial + 8 axial + 6 center) + N-source screening | 4 factors (pH, inoculum, C/N ratio, RPM) → EPS yield, reducing sugar, viable CFU | **#1 MVP CCD / RSM Benchmark & SEA Agro-Biotech Demo** |
| **C2** | **Sugarcane Press-Mud Bioethanol (Box-Behnken)** (Sanchez & Rodriguez-Fontalvo) | [Mendeley Data](https://doi.org/10.17632/wgv5w62yjk.2) · [`10.17632/wgv5w62yjk.2`](https://doi.org/10.17632/wgv5w62yjk.2) | **CC BY 4.0** | Yeast (*S. cerevisiae*) / Bioethanol & Fusel Alcohols | Batch DoE (sugarcane press-mud hydrolysate) | **Box-Behnken Design (BBD)** | Factors: Temperature (26–30 °C), stirring (RPM), pH (4.5–5.5), hydrolysis → ethanol, fusel alcohols, viability | **#1 MVP Box-Behnken RSM & Multi-Response Benchmark** |
| **C3** | ***A. candidus* L-Asparaginase (Plackett-Burman + CCD)** | [Mendeley Data](https://doi.org/10.17632/bdhc5xcb6h.3) · [`10.17632/bdhc5xcb6h.3`](https://doi.org/10.17632/bdhc5xcb6h.3) | **CC BY 4.0** | *Aspergillus candidus* UCCM 00117 / L-Asparaginase | Batch submerged fermentation DoE | **Sequential PB screening + RSM/CCD** | Factors: molasses, CSL, L-asparagine, K⁺, Mn²⁺, Cr³⁺ → `enzyme_activity` (U) | **#1 MVP Plackett-Burman Screening + Enzyme Activity RSM Benchmark** |
| **C4** | ***A. niger* Citric Acid 6-Factor CCD** (Kola et al., 2017) | *Data in Brief* 12:234–241 · [`10.1016/j.dib.2017.03.049`](https://doi.org/10.1016/j.dib.2017.03.049) | **CC BY 4.0** | *Aspergillus niger* NCIM 705 / Citric Acid | Batch DoE (6 factors) | **86 CCD runs** (79 factorial/axial + 7 center replicates) | Factors: sucrose, pH, RPM, time, temperature, O₂ flow → citric acid yield | **Stress-Test for High-Dimensional (28-Term) `statsmodels` Quadratic ANOVA** |
| **D1** | **`bioferm_synth` (In-House Mechanistic Generator on `SciPy` `solve_ivp`)** | Internal BioFermentation AI package (`worker-ml`) | **BSD-3-Clause** (`SciPy`/`NumPy`) | *E. coli* BL21(DE3), *B. subtilis* protease/amylase, *L. plantarum* probiotic | Batch & Fed-batch · `0.5 L` flask, `2 L`–`5 L` benchtop, `50 L` pilot | Configurable (`N = 3, 10, 25+`) + injected faults, contamination & DoE surfaces | Full 16 `Telemetry` + 10 `Lab Sample` canonical channels, `Batch Event`s, explicit `SYNTHETIC` provenance | **Primary Vietnamese R&D Customer Demo & Exhaustive Guardrail CI Generator** |

---

## 2. Area A — Industrial & Pilot Benchmark Datasets

### 2.1 IndPenSim 100-Batch Dataset (`10.17632/pdnjz7zz5x.1`) — Primary ML/MVDA Validation Benchmark

Developed by Goldrick et al. ([2015](https://doi.org/10.1016/j.jbiotec.2014.10.029); [2019](https://doi.org/10.1016/j.compchemeng.2019.05.037)) and hosted on Mendeley Data under **CC BY 4.0** ([`10.17632/pdnjz7zz5x.1`](https://doi.org/10.17632/pdnjz7zz5x.1)), IndPenSim is the bioprocess engineering community's gold-standard multi-batch fed-batch benchmark.

- **Structure & Scale:** 100 simulated industrial-scale (`100,000 L`) *Penicillium chrysogenum* fed-batch `Batch`es (~230 h duration) stored in `100_Batches_IndPenSim_V3.csv` (~2.5 GB uncompressed, 2,238 columns: **39 process/metadata columns** + 2,199 inline Raman shift columns spanning 689–2089 nm).
- **Pre-Processing for MVP:** Stripping the 2,199 Raman spectral columns produces a lightweight **~30–40 MB** tabular CSV preserving all 35+ process `Telemetry` and offline `Lab Sample` variables—small enough for fast CI runs and containerized seed scripts.
- **Control Regimes & `Model Cohort` Implications:**
  - **Batches 1–30:** Recipe-driven feeding (ideal homogeneous `Model Cohort` for Tier 2 forecasting and `Golden Batch Envelope` calibration).
  - **Batches 31–60:** Operator-controlled feeding (introduces realistic human-variability spread across `Batch`es).
  - **Batches 61–90:** Advanced Process Control (APC) using Raman feedback (useful for testing cohort drift / regime-shift sensitivity).
  - **Batches 91–100 (Labeled Fault & Deviation `Batch`es):** Deliberate operational anomalies—substrate feed rate ($F_s$) and aeration ($F_g$) drops (e.g., Batches 91, 95, 97), actuator/valve perturbations (Batches 92, 93, 96), nutrient/environmental drift (Batch 94), cooling water / thermal control disturbance (Batch 98), severe mass-balance / feed fault (Batch 99), and cascading compound system failure (Batch 100).
- **Dual-Cadence Authenticity:** Online `Telemetry` is logged every **0.2 h (12 minutes)**, whereas key analytical targets—offline Penicillin (`P:g/L`), Phenylacetic Acid precursor (`PAA:g/L`), Ammonia (`NH3:g/L`), Biomass (`X:g/L`), and Viscosity (`cP`)—are sampled at sparse, irregular laboratory intervals, directly mirroring BioFermentation AI's query-time `EFT` alignment architecture (`ADR-0001`).
- **Demo Caveat:** IndPenSim is a *100,000 L simulated antibiotic process*. Use it as our **rigorous CI/CD benchmark for ML accuracy, conformal interval coverage, and MPCA OOD fault detection**, and optionally for enterprise/industrial scale-up demos—**never** present it as a Vietnamese benchtop wet-lab experiment, and always display Goldrick et al. (2019) CC BY 4.0 attribution.

### 2.2 PenSim v2.0 & Python Ports — Licensing Audit

- **PenSim v2.0** ([Birol, Ündey, & Çinar, 2002](https://doi.org/10.1016/S0098-1354(02)00127-8)): Historic 100 L pilot penicillin simulator distributed by IIT under academic/educational terms without a commercial-permissive OSI license. **Avoid bundling.**
- **ScienceDB PenSim Dataset** ([`10.57760/sciencedb.09533`](https://doi.org/10.57760/sciencedb.09533)): Derived from PenSim v2.0 under ScienceDB platform data usage terms rather than a clean, verifiable CC BY 4.0/CC0 commercial license. **Avoid bundling** (IndPenSim A1 is strictly richer and cleanly CC BY 4.0).
- **IndPenSim MATLAB V2** (MathWorks File Exchange): Distributed under standard MathWorks File Exchange BSD-derived terms, but requires a commercial MATLAB runtime. **Reference only.**
- **`Mohan-Zhang-u/PenSimPy`** ([GitHub](https://github.com/Mohan-Zhang-u/PenSimPy)): Verified **MIT License**. Safe as an offline Python reference if additional simulated penicillin trajectories are ever desired.
- **`goelanmol124/IndPenSim_Python`** ([GitHub](https://github.com/goelanmol124/IndPenSim_Python)): **No `LICENSE` file present** (all rights reserved by default under copyright law). **Reject — do not bundle or derive code.**

---

## 3. Area B — Lab-Scale Microbial R&D Datasets (Real Wet-Lab Data)

### 3.1 Uhlendorff et al. (2026) — 52 Real Yeast Bioreactor Cultivations (`10.5281/zenodo.19690248`)

Published by OWL University of Applied Sciences and Arts on Zenodo ([`10.5281/zenodo.19690248`](https://doi.org/10.5281/zenodo.19690248), preprint `10.20944/preprints202611.0120`, **CC BY 4.0**), this is the **strongest real-world, multi-batch lab-to-pilot bioreactor dataset** identified in open literature for BioFermentation AI:

- **Scale & `Model Cohort` Fitness:** **52 controlled bioreactor `Batch`es** across **two `Vessel` classes** and **two `Strain`s**:
  - **48 benchtop `Batch`es (`0.7 L` working volume)** executed across 4 parallel stirred bioreactors (12 experiments, 72–76 h each) — large enough to exercise **Tier 2 (`15+`)** modeling on real wet-lab data!
  - **4 pilot `Batch`es (`10 L` working volume)** — exercises **strict `vessel_class` `Model Cohort` isolation (`ADR-0006`)** and the **`N < 5` analytics-only tier** on the 10 L cohort!
  - Two distinct yeast `Strain`s (*Saccharomyces cerevisiae* top-fermenting & *Saccharomyces pastorianus* bottom-fermenting) in wort-based media under systematic variations in temperature, aeration, pre-culture duration, and initial sugar concentration.
- **High-Resolution Dual-Cadence Data (43 Variables):**
  - **30 inline `Telemetry` channels at 30-second cadence:** pH, temperature, dissolved oxygen (DO), inline optical density (OD), stirrer speed (RPM), gas flows, acid/base additions, etc.
  - **13 offline `Lab Sample` assays (up to 3×/day):** glucose, ethanol, HPLC substrates/metabolites, cell dry weight, nutrient titers.
- **Authentic Messy Lab Reality:** Ships both **raw per-experiment `.xlsx` files** (preserving real sensor noise, transmission errors, outliers, missing gaps, and process interruptions!) and **time-axis-aligned `.csv` files** (`EFT = 0` at inoculation). This directly stress-tests BioFermentation AI's Excel `Mapping Profile` ingestion, `Ingestion Job` checksums, ADR-0006 `> 20%` `sensor_fault`/missingness exclusion rule, and query-time `EFT` alignment.

### 3.2 TU Berlin KIWI-biolab *E. coli* Fed-Batch Repositories (CC BY 4.0)

The Chair of Bioprocess Engineering (TU Berlin, Neubauer & Cruz Bournazou group) maintains public **CC BY 4.0** repositories accompanying peer-reviewed MDPI *Bioengineering* articles:

1. **Kemmer et al. (2024) — *E. coli* BL21(DE3) Recombinant Protein Enzymatic Fed-Batch** ([Paper `10.3390/bioengineering11020107`](https://doi.org/10.3390/bioengineering11020107); [GitLab `kemmer_2022_enzymatic-feed`](https://git.tu-berlin.de/bvt-htbd/public/kemmer_2022_enzymatic-feed)):
   - **39 automated mini-bioreactor (mL-scale) fed-batch `Batch`es** (+ 24 enzyme hydrolysis kinetic runs & cell-free controls) of *E. coli* BL21(DE3) expressing recombinant ELP-eGFP fusion protein under **IPTG induction**.
   - Tracks glucose, dextrin, **acetate** (overflow byproduct), OD/biomass, pH, ammonia base/acid additions, temperature, and discrete bolus dilution volumes.
   - Directly exercises `Batch Event` logging (`induction`, `feed_bolus`), overflow metabolism diagnostics, and Tier 1/Tier 2 recombinant *E. coli* modeling.
2. **Schröder-Kleeberg et al. (2025) — *E. coli* K-12 Batch & Fed-Batch in Semi-Defined Yeast Extract Media** ([Paper `10.3390/bioengineering12101081`](https://doi.org/10.3390/bioengineering12101081); [GitLab `schroeder-kleeberg_2024_ye_model`](https://git.tu-berlin.de/bvt-htbd/public/schroeder-kleeberg_2024_ye_model)):
   - **`10 mL` micro-scale & `1 L` instrumented benchtop bioreactor** runs of *E. coli* K-12 across **5 distinct commercial yeast extract `Media Formulation`s** (up to 20 g/L, pH 6.8, 30 °C), measuring online `DOT`, offline `OD600`, glucose (YSI 2900), and acetate (ion chromatography).
   - Ideal for validating `Media Formulation` versioning and benchtop `1 L` `E. coli` overflow dynamics.

### 3.3 Additional Verified Lab-Scale Sources & The Vietnamese Beachhead Data Gap

- **EU Bioindustry 4.0 / IBISBA Knowledge Hub** ([`hub.ibisba.eu`](https://hub.ibisba.eu/), **CC BY 4.0** metadata/open assets; verify individual file license badges before bundling): Provides authentic **Sartorius BioPAT MFCS 5 L bioreactor SCADA files** (*E. coli* WK6 nanobody production), 32 parallel **BioLectorXT** fed-batch cultivations, and ***Komagataella phaffii* (*Pichia pastoris* GS115/X-33)** methanol/ethanol-induced fed-batch campaigns. Invaluable for validating real Sartorius MFCS `Mapping Profile` parsers.
- **dAMN Growth Dynamics (`10.5281/zenodo.17908125`, MIT):** Combinatorial `Media Formulation` + OD/metabolite time series for *E. coli* and *P. putida* ([GitHub](https://github.com/brsynth/dAMN-main-release)). Useful for lightweight CI fixtures on `Media Formulation` ↔ growth curve ingestion.
- **Tran-Van *P. pastoris* X33 & *S. cerevisiae* Fed-Batch (`10.6084/m9.figshare.4762642`, CC BY 4.0):** Small Vietnamese academic comparison dataset (`N < 5`) of fed-batch hGM-CSF expression—an authentic fixture for validating the `N < 5` ML-disabled tier and offline-only `Lab Sample` ingestion.
- **Critical Market Finding (Why Synthetic Generation Is Mandatory):** Exhaustive verification across Zenodo, Mendeley Data, Figshare, and *Data in Brief* confirms a stark public-data gap: **permissively licensed, multi-batch (`15+` `Batch`es) instrumented bioreactor SCADA datasets for *Bacillus subtilis* industrial enzymes (protease/amylase/cellulase) and *Lactobacillus*/*Lactiplantibacillus* probiotics are virtually nonexistent in public repositories** (available deposits are overwhelmingly whole-genome sequences or endpoint DoE matrices). Because Vietnamese R&D laboratories heavily focus on enzymes, probiotics, and agro-biotech bioconversion, **pairing real CC-BY-4.0 benchmarks (A1, B1–B3, C1–C4) with a transparently labeled physics-grounded synthetic generator (`bioferm_synth`, Section 5) is essential** for realistic customer demos without misrepresenting biological claims.

---

## 4. Area C — Classical DoE & Media Optimization Public Datasets

BioFermentation AI's MVP Classical DoE engine (`pydoe` + `statsmodels` OLS/ANOVA/RSM, per `docs/research/fermentation-ml-doe.md`) requires verified, permissively licensed experimental design matrices covering screening (Plackett-Burman) and response surface optimization (CCD, Box-Behnken). All four datasets below are verified **CC BY 4.0**:

| Dataset | Primary Source & DOI | License | Design Type & Run Count | `Media Formulation` / Operating Factors | Measured `Lab Sample` Responses | MVP `pydoe` + `statsmodels` Validation Value |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **C1. *B. amyloliquefaciens* KW8 Cassava Pulp EPS** (Sutthi et al., 2025) | [Mendeley Data](https://data.mendeley.com/datasets/d92txwtn38/1) · [`10.17632/d92txwtn38.1`](https://doi.org/10.17632/d92txwtn38.1) · *Data in Brief* [`10.1016/j.dib.2025.111994`](https://doi.org/10.1016/j.dib.2025.111994) | **CC BY 4.0** | **4-Factor CCD (30 runs):** 16 factorial + 8 axial + 6 center replicates (+ 4-source N screening) | pH, inoculum size, C/N ratio (cassava pulp + yeast extract), agitation speed (`RPM`) | EPS yield (`product_titer`), reducing sugars (`glucose_conc`), viable count (`cell_viability`) | **#1 MVP CCD & SEA Demo:** Cassava pulp + *Bacillus* mirrors Vietnamese agro-biotech; 6 center points allow exact pure-error vs. lack-of-fit $F$-test. |
| **C2. Sugarcane Press-Mud Bioethanol** (Sanchez & Rodriguez-Fontalvo) | [Mendeley Data](https://doi.org/10.17632/wgv5w62yjk.2) · [`10.17632/wgv5w62yjk.2`](https://doi.org/10.17632/wgv5w62yjk.2) | **CC BY 4.0** | **Box-Behnken Design (BBD)** across pretreatment routes | Temperature (26–30 °C), stirring (`RPM`), pH (4.5–5.5), hydrolysis pretreatment | Ethanol yield (`product_titer`), fusel alcohols (`byproduct_conc`), yeast viability | **#1 MVP Box-Behnken Benchmark:** Tests quadratic RSM surface fitting plus **multi-objective desirability** (maximize ethanol, minimize fusel byproduct). |
| **C3. *A. candidus* L-Asparaginase** (Sequential PB + RSM) | [Mendeley Data](https://doi.org/10.17632/bdhc5xcb6h.3) · [`10.17632/bdhc5xcb6h.3`](https://doi.org/10.17632/bdhc5xcb6h.3) | **CC BY 4.0** | **Sequential Plackett-Burman screening → RSM / CCD** | Molasses, corn steep liquor, L-asparagine, K⁺, Mn²⁺, Cr³⁺ | L-asparaginase activity (`enzyme_activity`, U) | **#1 MVP Two-Stage Screening → RSM Workflow:** Exercises Pareto standardized effects (`pbdesign`) feeding significant factors into quadratic optimization for `enzyme_activity` (distinct from `product_titer` per `ADR-0001`). |
| **C4. *A. niger* Citric Acid 6-Factor CCD** (Kola, Mekala, & Goli, 2017) | *Data in Brief* 12:234–241 · [`10.1016/j.dib.2017.03.049`](https://doi.org/10.1016/j.dib.2017.03.049) | **CC BY 4.0** | **6-Factor CCD (86 runs):** 79 factorial/axial + 7 center replicates | Initial sucrose, initial pH, stirrer `RPM`, incubation time, temperature, O₂ flow rate | Citric acid concentration (`product_titer`) | **High-Dimensional ANOVA Stress Test:** 28-term full quadratic model (1 intercept + 6 linear + 6 quadratic + 15 interactions) validating `statsmodels` collinearity, VIF, and lack-of-fit diagnostics. |

---

## 5. Area D — Physics-Grounded Synthetic Fermentation Generators

### 5.1 Open-Source Python Bioprocess Simulator Audit

| Library / Repo | Primary Source | License | Core Dependency Trap / Notes | Recommendation |
| :--- | :--- | :--- | :--- | :--- |
| **`SciPy` (`scipy.integrate.solve_ivp`) + `NumPy`** | [github.com/scipy/scipy](https://github.com/scipy/scipy) | **BSD-3-Clause** | Already installed in `worker-ml`; supports stiff solvers (`BDF`/`Radau`) and exact root-finding `events=` for discrete `Batch Event`s; zero copyleft risk | **CHOSEN CORE ENGINE** for in-house `bioferm_synth` (~500 LOC) |
| **`pyFOOMB`** (Hemmerich et al., 2021) | [github.com/MicroPhen/pyFOOMB](https://github.com/MicroPhen/pyFOOMB) · [`10.1002/elsc.202000088`](https://doi.org/10.1002/elsc.202000088) | **MIT** *(wrapper)* + **`Assimulo` (LGPL-3.0)** | Mandatory `Assimulo` / SUNDIALS dependency is **LGPL-3.0** (triggers relinking/source obligations in packaged On-Premise distributions + heavy C-extension builds) | **Do NOT bundle in commercial MVP**; reference only for object-oriented event modeling |
| **`PC-Gym`** (Bloor et al., Imperial College) | [github.com/MaximilianB2/pc-gym](https://github.com/MaximilianB2/pc-gym) | **MIT** | Gymnasium RL/MPC control environments including bioreactors | **Defer to Phase 2/3** (useful if benchmarking online MPC/BO controllers) |
| **`PenSimPy`** (`Mohan-Zhang-u/PenSimPy`) | [github.com/Mohan-Zhang-u/PenSimPy](https://github.com/Mohan-Zhang-u/PenSimPy) | **MIT** | Python port of industrial penicillin fed-batch benchmark | **Optional offline reference** (A1 CSV already covers IndPenSim) |
| **`BioReactorDesign (BiRD)`** | [github.com/NatLabRockies/BioReactorDesign](https://github.com/NatLabRockies/BioReactorDesign) | **BSD-3-Clause** | OpenFOAM 3D CFD hydrodynamics toolbox — wrong abstraction level vs. 0D kinetic ODEs | **Out of scope** |

### 5.2 Mechanistic ODE Architecture (`bioferm_synth`)

Rather than taking on LGPL or MATLAB dependencies, BioFermentation AI should implement a deterministic, versioned Python module (`bioferm_synth`, ~500 LOC) directly on `SciPy` `solve_ivp(method="Radau")` and `numpy.random.Generator(PCG64(seed))`. Every equation is grounded in peer-reviewed bioprocess kinetics:

1. **Fed-Batch Mass & Volume Balances:**
   $$\frac{dV}{dt} = F_{\text{feed}}(t) + F_{\text{base}}(t) + F_{\text{acid}}(t) + F_{\text{antifoam}}(t) - F_{\text{evap}} - F_{\text{sample}}(t)$$
   $$\frac{dX}{dt} = \left(\mu - \frac{1}{V}\frac{dV}{dt}\right) X, \qquad \frac{dS}{dt} = \frac{F_{\text{feed}} S_{\text{in}} - S \frac{dV}{dt}}{V} - q_S X$$
2. **Growth, Substrate Inhibition, & Overflow Kinetics:**
   - **Monod / Haldane substrate kinetics** with temperature ($f_T(T)$ Arrhenius/cardinal bell curve) and pH ($f_{\text{pH}}(\text{pH})$) modifiers:
     $$\mu(S, O, P, T, \text{pH}) = \mu_{\max} \frac{S}{K_S + S + S^2 / K_{iS}} \cdot \frac{C_{O_2}}{K_O + C_{O_2}} \cdot \left(1 - \frac{P}{P_{\max}}\right)^n \cdot f_T(T) \cdot f_{\text{pH}}(\text{pH})$$
   - **Overflow metabolism (*E. coli* acetate / *S. cerevisiae* ethanol)** following [Xu, Jahic, & Enfors (1999)](https://doi.org/10.1021/bp9801087) and [Sonnleitner & Käppeli (1986)](https://doi.org/10.1002/bit.260280620): when glucose uptake $q_S$ exceeds respiratory capacity $q_{O,\max} / Y_{O/S}$, excess carbon overflows into inhibitory byproduct $A$ (acetate/ethanol), which is re-assimilated when glucose becomes limiting.
   - **Luedeking-Piret Product & Enzyme Formation** ([Luedeking & Piret, 1959](https://doi.org/10.1002/jbmte.390010406)):
     $$q_P = \alpha \mu + \beta \quad \text{(coupling growth-associated } \alpha \text{ and non-growth-associated } \beta \text{ synthesis)}$$
3. **Oxygen Transfer, Cascade Control, & Off-Gas Coupling:**
   $$\frac{dC_{O_2}}{dt} = k_L a(N, Q_g) \cdot \left(C^*(T, P_{\text{head}}) - C_{O_2}\right) - \text{OUR} - \frac{C_{O_2}}{V}\frac{dV}{dt}, \qquad k_L a = k_0 \left(\frac{N}{N_0}\right)^{a} \left(\frac{Q_g}{V}\right)^{b}$$
   - PI DO-cascade controller manipulates `agitation_speed` ($N$, capped at `Vessel` `max_rpm`) and `aeration_flow` ($Q_g$, converted to `aeration_vvm` $= Q_g / V$) to hold `dissolved_oxygen_pct` near setpoint (e.g., 30% air sat); when `max_rpm` saturates at high biomass, DO realistically drops—producing authentic oxygen-limitation signatures!
   - Off-gas `offgas_o2` (%) and `offgas_co2` (%) derive directly from $\text{OUR}$ and respiratory quotient ($\text{RQ} = \text{CER}/\text{OUR}$).
4. **pH & Titration Balance:** Acid/base production proportional to organic acid / $\text{CO}_2$ / $\text{NH}_4^+$ uptake drives a realistic PI pH controller emitting cumulative `base_added_vol` and `acid_added_vol`.

### 5.3 Four Vietnamese-Relevant Synthetic Archetypes

```mermaid
flowchart LR
    Seed["Deterministic Seed + Cohort Config\n(Strain, Vessel, Media Formulation)"] --> ODE["SciPy solve_ivp (Radau)\nMechanistic ODE + PI Controllers"]
    Events["Discrete Batch Event Schedule\n(inoculation, feed_start, induction, bolus, fault)"] --> ODE
    ODE --> Clean["Continuous Ground-Truth State\n(X, S, P, A, DO, pH, T, V, OUR, CER)"]
    Clean --> Tel["Telemetry Emitter (1-min cadence)\n+ AR(1) drift + Gaussian noise + dropouts"]
    Clean --> Lab["Lab Sample Emitter (6-12 irregular pts)\n+ 5-10% assay CV + turnaround lag"]
    Clean --> Faults["Fault / Contamination / Deviation Injectors\n(OOD T²/SPE, >20% sensor_fault, confirmed contam)"]
    Tel --> Prov["Immutable Provenance Wrapper\ndata_origin='synthetic_ode_v1' + UI Banner"]
    Lab --> Prov
    Faults --> Prov
```

1. **Archetype S1 — *E. coli* BL21(DE3) Fed-Batch Recombinant Enzyme (`5 L` `benchtop_bioreactor`, 24–36 h):** Exponential glucose feed ($F(t) = F_0 e^{\mu_{\text{set}}(t - t_{\text{feed}})}$), IPTG `induction` `Batch Event` at `EFT = 12 h`, Xu-Jahic-Enfors acetate overflow (`byproduct_conc`), DO-RPM cascade saturation, `product_titer` (g/L) + `od600` + `dry_cell_weight` + `glucose_conc`.
2. **Archetype S2 — *Bacillus subtilis* Fed-Batch Alkaline Protease / α-Amylase (`5 L` `benchtop_bioreactor` & `50 L` `pilot_bioreactor`, 48–72 h):** Directly tailored to Vietnamese industrial enzyme R&D! Monod-Haldane growth, post-exponential Luedeking-Piret enzyme secretion measured in **`enzyme_activity` (U/mL)** (testing `ADR-0001` separation from `product_titer` g/L), foam-triggered `antifoam_added_vol` bolus `Batch Event`s, and dual-scale cohorts (`5 L` vs `50 L`) to verify strict `Model Cohort` isolation.
3. **Archetype S3 — *Lactiplantibacillus plantarum* Batch Probiotic / Lactic Acid (`0.5 L` `shake_flask` & `2 L` `benchtop_bioreactor`, 24–36 h):** Directly tailored to Vietnamese probiotic/aquaculture/food R&D! Anaerobic/microaerophilic batch mode, heavy lactic acid formation (`product_titer` / `byproduct_conc`) tightly coupled to NaOH `base_added_vol` titration, low `redox_orp` (mV), and `cell_viability` (CFU/mL & %).
4. **Archetype S4 — Ground-Truth Classical DoE / RSM Surface Generator:** Evaluates known quadratic response surfaces ($y = \beta_0 + \sum \beta_i x_i + \sum \beta_{ii} x_i^2 + \sum \beta_{ij} x_i x_j + \varepsilon$) on `pydoe` Plackett-Burman, CCD, and Box-Behnken matrices with configurable pure-error variance and optional curvature failure—enabling deterministic unit tests asserting exact `statsmodels` ANOVA $p$-values, lack-of-fit flags, and optimum recovery within $\pm 2\%$.

### 5.4 Dual-Cadence Observation Noise & Fault/Deviation Injectors

To rigorously exercise every `ADR-0006` data-quality exclusion and OOD suppression path, `bioferm_synth` injects four realistic failure modes onto designated `Batch`es:

| Injected Failure Mode | Physical / Sensor Mechanism | Expected BioFermentation AI System Behavior (`ADR-0006`) |
| :--- | :--- | :--- |
| **`contamination` (`Batch` status `contaminated`)** | Competing fast-growing contaminant introduced at random `EFT` (e.g., 14 h): sudden `dissolved_oxygen_pct` crash, accelerated `base_added_vol` demand, `offgas_co2` spike, `Lab Sample` `contamination_check = confirmed`. | Automatically **excluded** from `Model Version` training & `Golden Batch Envelope`; triggers OOD suppression (`in_domain = false`) if evaluated live; selectable as negative reference in deviation diagnosis. |
| **`sensor_fault` (> 20% corrupted `Telemetry`)** | DO probe fouling (exponential downward drift or step jump) or pH probe flatline spanning > 25% of `Batch` `EFT`, plus dropped timestamp blocks. | Automatically **excluded** from training (`> 20%` `sensor_fault`/missing core `Telemetry` rule); triggers ingestion quality warnings and `unaligned` flags where `Lab Sample`s lack valid nearby `Telemetry`. |
| **`process_deviation` (OOD Operational Excursion)** | Cooling failure (+4.5 °C `temperature` ramp), feed pump partial blockage (50% `feed_rate` drop), or aeration valve drop causing biomass/titer loss while sensors remain healthy. | Triggers `Golden Batch Envelope` **MPCA $T^2 > T^2_{0.99}$ and/or $\text{SPE} > \text{SPE}_{0.99}$**, **hard-suppresses point forecast**, blocks `parameter_adjustment` `AI Proposal`, and pivots immediately to `deviation_diagnosis` with top contributing variables. |
| **Irregular `Lab Sample` / Phase Lag** | Random $\pm 1.5$ h lag-phase shift across `Batch`es (testing DTW/`EFT` alignment), irregular offline sample timing with 5–10% analytical CV, 4–12 h `assay_completed_at` delay, and one sample outside the query-time alignment window (`unaligned = true`). | Exercises DTW batch alignment, query-time `time_bucket_gapfill()` tolerance flagging, and realistic forecast horizon progression as `Lab Sample`s arrive. |

---

## 6. Canonical Parameter Mapping Matrix (`ADR-0001`)

The table below maps columns from our recommended public datasets and `bioferm_synth` directly to BioFermentation AI's **16 seeded `Telemetry` parameters** (12 core + 4 optional) and **10 seeded `Lab Sample` parameters** (`ADR-0001`). Only deterministic algebraic unit conversions are permitted; physically non-interconvertible measures remain distinct parameters.

### 6.1 Continuous Online `Telemetry` Parameters (16 Seeded)

| Canonical `parameter_id` | Canonical Unit (QUDT/ASM) | **A1: IndPenSim** (`100_Batches_IndPenSim_V3.csv`) | **B1: Uhlendorff Yeast** (`10.5281/zenodo.19690248`) | **B2/B3: TU Berlin *E. coli*** (Kemmer / Schröder-Kleeberg) | **D1: `bioferm_synth`** | Conversion / `Mapping Profile` Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `temperature` *(core)* | `°C` | `Temperature(T:K)` | Inline Temperature (`°C`) | Reactor Temp (`°C`) | `T_c` (`°C`) | **IndPenSim:** algebraic $T(^\circ\text{C}) = T(\text{K}) - 273.15$ (store both raw `K` & canonical `°C`) |
| `ph` *(core)* | `pH` | `Bioreactor pH(pH:pH)` | Inline pH (`pH`) | Online/at-line pH (`pH`) | `pH` (`pH`) | Direct 1:1 dimensionless |
| `dissolved_oxygen_pct` *(core)* | `% air sat` | *Not natively reported* | Inline DO (`% air sat`) | Online `DOT` (`% air sat`) | `do_pct` (`%`) | **Distinct from `dissolved_oxygen_conc` (`ADR-0001`)**—never convert without Henry's law salinity/pressure model |
| `dissolved_oxygen_conc` *(core)* | `mg/L` | `Dissolved oxygen concentration(DO2:mg/L)` | *(Optional if calibrated mg/L)* | *N/A* | `do_mg_l` (`mg/L`) | Direct 1:1 in `mg/L` |
| `agitation_speed` *(core)* | `rpm` | `Agitator RPM(RPM:RPM)` | Inline Stirrer Speed (`rpm`) | Stirrer RPM (`rpm`) | `rpm` (`rpm`) | Direct 1:1 |
| `aeration_flow` *(core)* | `L/min` | `Aeration rate(Fg:L/h)` | Inline Gas Flow (`L/min` or `L/h`) | Gas flow (1 L benchtop) | `q_air_lpm` (`L/min`) | **IndPenSim:** algebraic $\text{L/min} = (\text{L/h}) / 60$ |
| `aeration_vvm` *(core)* | `vvm` | Derived (`Fg / (60 * V)`) *(optional view)* | Derived if `V` present | Derived if `V` present | `vvm` (`min⁻¹`) | Store as distinct canonical parameter if controller logs native `vvm` |
| `feed_rate` *(core)* | `mL/h` *(or `L/h`)* | `Sugar feed rate(Fs:L/h)` | *N/A (batch wort)* | Enzymatic / pump feed rate | `f_feed_ml_h` (`mL/h`) | **IndPenSim:** algebraic $\text{mL/h} = (\text{L/h}) \times 1000$ (preserve raw `L/h` in `raw_unit`) |
| `cumulative_feed_vol` *(core)* | `mL` *(or `L`)* | Integrated `Fs * dt` (or custom) | *N/A* | Cumulative dextrin/glucose bolus vol (`mL`) | `v_feed_cum_ml` (`mL`) | Kemmer B2 logs discrete bolus volumes directly |
| `base_added_vol` *(core)* | `mL` | Integrated `Base flow rate(Fb:L/h)` + `Ammonia flow(Famm:L/h)` | Inline Base Addition (`mL`) | Ammonia base bolus vol (`mL`) | `v_base_cum_ml` (`mL`) | Map raw flow rate to custom/rate param or integrate cleanly in ETL fixture with raw provenance |
| `acid_added_vol` *(core)* | `mL` | Integrated `Acid flow rate(Fa:L/h)` | Inline Acid Addition (`mL`) | Acid bolus vol (`mL`) | `v_acid_cum_ml` (`mL`) | Same cumulative-vs-rate discipline as `base_added_vol` |
| `antifoam_added_vol` *(core)* | `mL` | *Not in standard 39 cols* | *Verify per-reactor sheet* | *N/A* | `v_antifoam_ml` (`mL`) | Exercised directly by `bioferm_synth` Archetype S2 (*B. subtilis*) |
| `vessel_weight` *(opt)* | `kg` | `Vessel weight(W:kg)` | Reactor balance weight (if logged) | *N/A* | `weight_kg` (`kg`) | Direct 1:1 (`kg`); IndPenSim also carries `Vessel volume(V:L)` as custom param |
| `offgas_co2` *(opt)* | `%` | `CO2 concentration in off-gas(CO2:%)` | Inline Off-gas CO₂ (if present in 30 inline) | *N/A* | `co2_offgas_pct` (`%`) | Direct 1:1 (`% v/v`) |
| `offgas_o2` *(opt)* | `%` | `O2 concentration in off-gas(O2:%)` | Inline Off-gas O₂ (if present in 30 inline) | *N/A* | `o2_offgas_pct` (`%`) | Direct 1:1 (`% v/v`) |
| `redox_orp` *(opt)* | `mV` | *N/A* | *N/A* | *N/A* | `orp_mv` (`mV`) | Exercised directly by `bioferm_synth` Archetype S3 (*L. plantarum* anaerobic/microaerophilic) |

### 6.2 Discrete Offline `Lab Sample` Parameters (10 Seeded)

| Canonical `parameter_id` | Canonical Unit | **A1: IndPenSim** | **B1: Uhlendorff Yeast** | **B2/B3: TU Berlin *E. coli*** | **C1–C4: DoE Matrices** | **D1: `bioferm_synth`** | Mapping & `ADR-0001` Rules |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `od600` | `AU` | *N/A* | Offline/Inline OD | `OD600` (photometer) | *N/A* | `od600` (`AU`) | Never auto-convert to `dry_cell_weight` (`Strain`-dependent factor) |
| `dry_cell_weight` | `g/L` | `Biomass concentration(X:g/L)` | Offline Cell Dry Weight (`g/L`) | Biomass (`g/L`) | *N/A* | `dcw_g_l` (`g/L`) | Direct 1:1 |
| `wet_cell_weight` | `g/L` | *N/A* | *Verify offline sheet* | *N/A* | *N/A* | `wcw_g_l` (`g/L`) | Distinct from `dry_cell_weight` |
| `cell_viability` | `%` *(or `CFU/mL`)* | *N/A* | Offline viability (if in 13 offline) | *N/A* | **C1** viable CFU; **C2** yeast viability | `viability_pct` / `cfu_ml` | Keep `%` vs `CFU/mL` unit-checked (no algebraic cross-conversion) |
| `glucose_conc` | `g/L` | `Substrate concentration(S:g/L)` | Offline Glucose (`g/L`) | Glucose (YSI 2900, `g/L`) | **C1** reducing sugar; **C4** sucrose (custom/secondary) | `glucose_g_l` (`g/L`) | Direct 1:1 (`g/L`); `mM` converts algebraically via $0.18016\text{ g/mmol}$ |
| `secondary_substrate_conc` | `g/L` | `PAA concentration(PAA:g/L)` or `NH3(g/L)` | Offline Maltose / Wort sugars (HPLC) | Dextrin (`g/L`) in B2 | **C3** L-asparagine / molasses; **C4** sucrose | `secondary_sub_g_l` (`g/L`) | Use `Organization` custom parameters (`paa_conc`, `nh3_conc`) when > 1 secondary substrate exists simultaneously |
| `product_titer` | `g/L` | `Penicillin concentration(P:g/L)` | Offline Ethanol (`g/L` or `% v/v`) | Recombinant ELP-eGFP titer (B2) | **C1** EPS (`g/L`); **C2** Ethanol (`g/L`); **C4** Citric acid (`g/L`) | `titer_g_l` (`g/L`) | **Distinct from `enzyme_activity` (`ADR-0001`)** |
| `enzyme_activity` | `U/mL` | *N/A* | *N/A* | *N/A* | **C3** L-asparaginase (`U` / `U/mL`) | `enzyme_u_ml` (`U/mL`) | Exercised by **C3** (*A. candidus*) & **D1** Archetype S2 (*B. subtilis* protease/amylase) |
| `byproduct_conc` | `g/L` | *N/A* | Offline glycerol / organic acids (HPLC) | **Acetate (`g/L`)** (IC, B2 & B3) | **C2** Fusel alcohols | `byproduct_g_l` (`g/L`) | Captures overflow metabolites (acetate, fusel alcohols, lactic acid byproduct) |
| `contamination_check` | `enum` (`none` / `suspected` / `confirmed`) | *N/A* | Process-interruption annotations | *N/A* | *N/A* | `contam_status` | Exercised directly by `bioferm_synth` contamination injector (`ADR-0006` auto-exclusion) |

> **`Elapsed Fermentation Time (EFT)` Alignment Note:** Both IndPenSim (`Time (h)` starting at `0`) and Uhlendorff aligned CSVs (`inoculation = 0 h`) supply relative `EFT` hours without production UTC timestamps. Per `ADR-0001`, our benchmark ingestion fixtures synthesize deterministic `inoculation_at` UTC timestamps per `Batch` and derive `recorded_at = inoculation_at + timedelta(hours=eft)` so TimescaleDB hypertables and `time_bucket_gapfill()` execute identically to live customer uploads.

---

## 7. MVP ML & Analytics Validation Matrix (`ADR-0006`)

The table below maps how the recommended dataset suite exercises every single MVP analytical tier, exclusion rule, and governance guardrail defined in `ADR-0006` and `docs/research/fermentation-ml-doe.md`:

| MVP Capability / Guardrail (`ADR-0006`) | Exact Test Dataset Slice | Assertions & Pass Criteria in `worker-ml` CI |
| :--- | :--- | :--- |
| **Tier 0 (`N < 5` Clean `Batch`es): ML Disabled** | **B1** `10 L` pilot cohort (`N = 4`), **B6** Tran-Van (`N < 5`), or **D1** `N = 3` slice | `Model Version` training returns `insufficient_cohort_data`; UI shows descriptive overlay + `Golden Batch Envelope` only (at `N >= 3`); zero `Forecast Run`s or `parameter_adjustment` `AI Proposal`s allowed. |
| **Tier 1 (`5 <= N <= 14`): Exploratory PLS / GP** | **A1** IndPenSim Batches `1–10` (`N = 10`); **B1** `0.7 L` *S. cerevisiae* subset (`N = 10`); **D1** Archetype S1 (`N = 8`) | Trains `PLSRegression` + `GaussianProcessRegressor` (Matérn + `WhiteKernel`) under **Leave-One-Batch-Out (LOBO)**; posterior variance widens on held-out extreme operating points; **`parameter_adjustment` `AI Proposal`s strictly blocked** (`exploratory_only = true`). |
| **Tier 2 (`N >= 15`): LightGBM + MAPIE CV+ + SHAP** | **A1** IndPenSim Batches `1–30` (`N = 30` recipe cohort) & `1–90` (`N = 90`); **B1** `0.7 L` cohort (`N >= 20`); **B2** Kemmer *E. coli* (`N = 39`); **D1** Archetypes S1–S3 (`N = 25` each) | Trains regularized `LightGBM` under **`GroupKFold(groups=batch_id)`** (assert zero timestamp leakage across folds); `MAPIE` `CrossConformalRegressor` achieves empirical marginal coverage $\ge 75\%$ at nominal 80% and $\ge 90\%$ at nominal 95% on held-out normal `Batch`es; `SHAP` attributions map strictly to canonical `parameter_id`s inside `Evidence Snapshot`. |
| **`Golden Batch Envelope` (`3+` Normal) & OOD Hard-Suppression** | **A1** Envelope from Batches `1–10` → evaluate normal Batches `11–30` vs. **fault Batches `91–100`**; **D1** Archetype S1/S2 normal vs. injected `process_deviation` & `contamination` `Batch`es | MPCA $T^2$ and SPE stay below 99% limits on $\ge 90\%$ of clean test `Batch`es and **trigger OOD ($T^2 > T^2_{0.99}$ or $\text{SPE} > \text{SPE}_{0.99}$)** on fault Batches `91, 95, 97, 99, 100` and injected deviations; **`Forecast Run` hard-suppresses point estimate (`point_forecast = null`, `in_domain = false`)** and pivots to `deviation_diagnosis`. |
| **Training Auto-Exclusion Guardrails** | **B1** raw `.xlsx` runs with sensor dropouts + **D1** injected `contaminated` (`contamination_check = confirmed`), `aborted`, and `> 20%` `sensor_fault` `Batch`es | Verify excluded `batch_ids` never appear in `Model Version.training_batch_ids[]` or `Golden Batch Envelope` reference set, yet remain queryable for visual comparison and root-cause analysis. |
| **Strict Per-`Lab` `Model Cohort` Isolation** | **B1** (`0.7 L` `benchtop_bioreactor` vs `10 L` `pilot_bioreactor`; *S. cerevisiae* vs *S. pastorianus*) + **D1** (`5 L` vs `50 L` *B. subtilis*) | Verify attempting to pool `0.7 L` + `10 L` or different `Strain`s into one `Model Cohort` is rejected by FastAPI validation. |
| **Classical DoE / RSM (`pydoe` + `statsmodels`)** | **C1** (*B. amyloliquefaciens* 30-run CCD), **C2** (Sugarcane BBD), **C3** (L-Asparaginase PB+CCD), **C4** (*A. niger* 86-run CCD), **D1** Archetype S4 | Verify design matrix generation, ANOVA $F$/$p$-values, lack-of-fit test on center points, Pareto screening rank order, and stationary-point optimum recovery (`doe_plan` `AI Proposal` → `Domain Reviewer` approval → `planned` `Batch` materialization). |

---

## 8. Commercial License & Demo Integrity Audit

### 8.1 Distribution & Bundling Classification

| Status | Assets | Commercial SaaS & On-Premise Rules |
| :--- | :--- | :--- |
| **APPROVED — Commercial Bundling & Customer Demos** | **A1** IndPenSim (`10.17632/pdnjz7zz5x.1`, CC BY 4.0); **B1** Uhlendorff Yeast (`10.5281/zenodo.19690248`, CC BY 4.0); **B2** Kemmer *E. coli* (`10.3390/bioengineering11020107`, CC BY 4.0); **B3** Schröder-Kleeberg *E. coli* (`10.3390/bioengineering12101081`, CC BY 4.0); **C1–C4** DoE datasets (all CC BY 4.0); **D1** `bioferm_synth` (`SciPy`/`NumPy` BSD-3-Clause) | Safe for commercial SaaS and On-Premise demo seeding **provided** every CC BY 4.0 dataset includes an explicit citation & license notice in `NOTICE.md`, `Experiment.metadata`, and demo UI footer (author, title, DOI, CC BY 4.0 link, and notation of any preprocessing such as stripping Raman columns). |
| **APPROVED — CI / Internal Validation Only (Verify Per-File License Before Any Bundling)** | **B4** IBISBA / Bioindustry 4.0 (`hub.ibisba.eu`, CC BY 4.0 metadata — verify individual downloadable assay file license); **B5** dAMN (`10.5281/zenodo.17908125`, MIT); **B6** Tran-Van (`10.6084/m9.figshare.4762642`, CC BY 4.0); **A4** `Mohan-Zhang-u/PenSimPy` (MIT); **`PC-Gym`** (MIT) | Use in automated CI test pipelines and internal parser/ML validation; do not ship in customer-facing demo bundles without explicit per-file attribution verification. |
| **REJECTED — Do NOT Bundle or Copy** | **A2** Original PenSim v2.0 (IIT academic terms); **A3** ScienceDB `10.57760/sciencedb.09533` (ambiguous platform terms); **A5** `goelanmol124/IndPenSim_Python` (no `LICENSE` file); **`pyFOOMB` + `Assimulo`** (LGPL-3.0 runtime dependency) | Strictly excluded from commercial repositories, Docker images, and customer deliverables. |

### 8.2 Demo Integrity Guardrails (Preventing Fabricated Biological Claims)

Vietnamese biotech buyers (university labs, institutes, and industrial fermentation enterprises) are domain scientists who immediately distrust AI vendors making unverified yield claims. BioFermentation AI enforces four hard engineering guardrails on all demo `Organization`s:

1. **Immutable Origin Tagging:** Every `Batch` and `Experiment` seeded by `bioferm_synth` stores `data_origin = "synthetic_ode_v1"`, `generator_version`, `prng_seed`, and `ode_model_ref` (e.g., `"Xu-Jahic-Enfors-1999"`) in PostgreSQL and in the immutable `Audit Trail`.
2. **Persistent Bilingual Demo Provenance Banner:** Any UI view displaying a synthetic `Experiment`, `Batch`, `Forecast Run`, or `AI Proposal` renders an un-dismissible header badge:
   - **VI:** *"Dữ liệu mô phỏng cơ chế vật lý (Synthetic Demo Data) — Chỉ phục vụ minh họa quy trình phân tích, không phải kết quả thực nghiệm sinh học."*
   - **EN:** *"Physics-Grounded Synthetic Demo Data — For platform workflow demonstration only; not empirical wet-lab measurements."*
3. **Explicit `Evidence Snapshot` Grounding:** `AI Proposal`s generated on synthetic or public benchmark cohorts embed `[SYNTHETIC]` or `[PUBLIC BENCHMARK: DOI ...]` prefixes in every `Evidence Snapshot` citation so generated technical reports and PDFs can never be mistaken for proprietary wet-lab findings.
4. **Honest Benchmark Framing in Customer Demos:**
   - Use **C1** (*B. amyloliquefaciens* KW8 cassava pulp, CC BY 4.0) and **B1** (Uhlendorff 52-batch real yeast, CC BY 4.0) when demonstrating *"real published wet-lab data ingested end-to-end"*.
   - Use **D1** (`bioferm_synth` *E. coli* / *B. subtilis* protease / *L. plantarum* probiotic) when demonstrating full Vietnamese benchtop/pilot workflows, `Batch Event`s, `contamination` auto-exclusion, and OOD `deviation_diagnosis`—explicitly explaining the underlying peer-reviewed kinetic equations rather than claiming wet-lab provenance.

---

## 9. Recommended Implementation Roadmap for MVP Seeding & CI

1. **Create `data/benchmarks/` manifest (`datasets.lock.json`)** pinning exact DOIs, SHA-256 checksums, CC BY 4.0 attribution strings, and reproducible download/preprocessing scripts (never committing the 2.5 GB raw IndPenSim CSV into Git; store compact stripped fixtures in S3/MinIO or Git LFS for CI).
2. **Build `bioferm_synth` inside `worker-ml`** (~500 LOC pure Python on `SciPy` `solve_ivp` + `NumPy`):
   - CLI entrypoint `bioferm-synth seed --archetype [ecoli_fedbatch|bsubtilis_enzyme|lplantarum_batch|doe_rsm] --seed 42 --output-dir ./fixtures` emitting canonical CSV/Excel files that pass through the **exact same `Ingestion Job` + `Mapping Profile` pipeline** used by real customer uploads (dogfooding ingestion + validation end-to-end!).
3. **Wire CI Regression Gates:**
   - `tests/ml/test_indpensim_tier2_and_ood.py` (A1: Tier 2 LOBO/GroupKFold, MAPIE coverage, MPCA OOD suppression on Batches 91–100).
   - `tests/ingestion/test_uhlendorff_messy_xlsx.py` (B1: raw `.xlsx` `Mapping Profile`, `0.7 L` vs `10 L` `Model Cohort` isolation, `> 20%` `sensor_fault` exclusion).
   - `tests/doe/test_public_rsm_matrices.py` (C1–C4: `pydoe` + `statsmodels` ANOVA, lack-of-fit, Plackett-Burman Pareto ranking, Box-Behnken multi-response optimum).
   - `tests/e2e/test_synth_vietnam_demo_guardrails.py` (D1: `N < 5`, `5–14`, `15+` tier transitions, `contamination` auto-exclusion, and `SYNTHETIC` banner/provenance verification).

---

## References (Primary Sources)

1. Goldrick, S., Ştefan, A., Lovett, D., Montague, G., & Lennox, B. (2015). *The development of an industrial-scale fed-batch fermentation simulation.* Journal of Biotechnology, 193, 70–82. [`10.1016/j.jbiotec.2014.10.029`](https://doi.org/10.1016/j.jbiotec.2014.10.029)
2. Goldrick, S., Duran-Villalobos, C., Jankauskas, K., Lovett, D., Farid, S. S., & Lennox, B. (2019). *Modern day monitoring and control challenges outlined on an industrial-scale benchmark fermentation process.* Computers & Chemical Engineering, 130, 106471. [`10.1016/j.compchemeng.2019.05.037`](https://doi.org/10.1016/j.compchemeng.2019.05.037) · Dataset (CC BY 4.0): [`10.17632/pdnjz7zz5x.1`](https://doi.org/10.17632/pdnjz7zz5x.1)
3. Birol, G., Ündey, C., & Çinar, A. (2002). *A modular simulation package for fed-batch fermentation: Penicillin production.* Computers & Chemical Engineering, 26(11), 1553–1565. [`10.1016/S0098-1354(02)00127-8`](https://doi.org/10.1016/S0098-1354(02)00127-8)
4. Uhlendorff, S., Fulek, R., Eimler, J., Schneider, J., Frahm, B., & Pein-Hackelbusch, M. (2026). *Dataset Based on Inline Monitoring and Offline Analysis of Yeast Cultivations.* Zenodo (CC BY). [`10.5281/zenodo.19690248`](https://doi.org/10.5281/zenodo.19690248)
5. Kemmer, A., Cai, L., Born, S., Cruz Bournazou, M. N., & Neubauer, P. (2024). *Enzyme-Mediated Exponential Glucose Release: A Model-Based Strategy for Continuous Defined Fed-Batch in Small-Scale Cultivations.* Bioengineering, 11(2), 107 (CC BY 4.0). [`10.3390/bioengineering11020107`](https://doi.org/10.3390/bioengineering11020107) · Repo: [`git.tu-berlin.de/bvt-htbd/public/kemmer_2022_enzymatic-feed`](https://git.tu-berlin.de/bvt-htbd/public/kemmer_2022_enzymatic-feed)
6. Schröder-Kleeberg, F., Zoellkau, M., Glaser, M., Bosch, C., Brunner, M., Cruz Bournazou, M. N., & Neubauer, P. (2025). *Modelling of Escherichia coli Batch and Fed-Batch Processes in Semi-Defined Yeast Extract Media.* Bioengineering, 12(10), 1081 (CC BY 4.0). [`10.3390/bioengineering12101081`](https://doi.org/10.3390/bioengineering12101081) · Repo: [`git.tu-berlin.de/bvt-htbd/public/schroeder-kleeberg_2024_ye_model`](https://git.tu-berlin.de/bvt-htbd/public/schroeder-kleeberg_2024_ye_model)
7. EU Bioindustry 4.0 / IBISBA Knowledge Hub (Horizon Europe Grant 101094287). Open Bioprocess Datasets (*E. coli* BioPAT MFCS / BioLectorXT; *K. phaffii* fed-batch). [`hub.ibisba.eu`](https://hub.ibisba.eu/)
8. dAMN Experimental Growth Dynamics Dataset (`brsynth/dAMN-main-release`, MIT). Zenodo: [`10.5281/zenodo.17908125`](https://doi.org/10.5281/zenodo.17908125) · GitHub: [`github.com/brsynth/dAMN-main-release`](https://github.com/brsynth/dAMN-main-release)
9. Tran-Van, H. *Fed-batch fermentation results of P. pastoris X33::hgmcsf and S. cerevisiae BY4742/pYES2-hgmcsf.* Figshare (CC BY 4.0). [`10.6084/m9.figshare.4762642`](https://doi.org/10.6084/m9.figshare.4762642)
10. Sutthi, N., Karirat, T., Promjamorn, P., Ma, N. L., & Luang-In, V. (2025). *Data on the production of antioxidant exopolysaccharides produced by Bacillus amyloliquefaciens KW8 using cassava pulp and nitrogen supplement optimized via Response Surface Methodology.* Data in Brief, 62, 111994 (CC BY 4.0). [`10.1016/j.dib.2025.111994`](https://doi.org/10.1016/j.dib.2025.111994) · Dataset: [`10.17632/d92txwtn38.1`](https://doi.org/10.17632/d92txwtn38.1)
11. Sanchez, N., & Rodriguez-Fontalvo, D. *Dataset for fermentation of sugarcane press-mud: Effect of Temperature, Stirring, pH, and hydrolysis on ethanol and fusel alcohol content.* Mendeley Data (CC BY 4.0). [`10.17632/wgv5w62yjk.2`](https://doi.org/10.17632/wgv5w62yjk.2)
12. *Data for: Bioprocess optimization of nutritional parameters for enhanced anti-leukemic L-asparaginase production by Aspergillus candidus UCCM 00117: a sequential statistical approach.* Mendeley Data (CC BY 4.0). [`10.17632/bdhc5xcb6h.3`](https://doi.org/10.17632/bdhc5xcb6h.3)
13. Kola, A. K., Mekala, M., & Goli, V. R. (2017). *Experimental design data for the biosynthesis of citric acid using Central Composite Design method.* Data in Brief, 12, 234–241 (CC BY 4.0). [`10.1016/j.dib.2017.03.049`](https://doi.org/10.1016/j.dib.2017.03.049)
14. Hemmerich, J., Tenhaef, N., Wiechert, W., & Noack, S. (2021). *pyFOOMB: Python framework for object oriented modeling of bioprocesses.* Engineering in Life Sciences, 21(3–4), 242–257. [`10.1002/elsc.202000088`](https://doi.org/10.1002/elsc.202000088)
15. Bloor, M. et al. *PC-Gym: Process Control Gym* (MIT). [`github.com/MaximilianB2/pc-gym`](https://github.com/MaximilianB2/pc-gym)
16. Luedeking, R., & Piret, E. L. (1959). *A kinetic study of the lactic acid fermentation. Batch process at controlled pH.* Journal of Biochemical and Microbiological Technology and Engineering, 1(4), 393–412. [`10.1002/jbmte.390010406`](https://doi.org/10.1002/jbmte.390010406)
17. Sonnleitner, B., & Käppeli, O. (1986). *Growth of Saccharomyces cerevisiae is controlled by its limited respiratory capacity: Formulation and verification of a hypothesis.* Biotechnology and Bioengineering, 28(6), 927–937. [`10.1002/bit.260280620`](https://doi.org/10.1002/bit.260280620)
18. Xu, B., Jahic, M., & Enfors, S.-O. (1999). *Modeling of overflow metabolism in batch and fed-batch cultures of Escherichia coli.* Biotechnology Progress, 15(1), 81–90. [`10.1021/bp9801087`](https://doi.org/10.1021/bp9801087)
