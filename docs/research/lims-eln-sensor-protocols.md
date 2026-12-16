# LIMS, ELN, and Bioreactor Sensor Integration Protocols & Vietnam Lab Landscape

**Issue:** `GenTpham/BioFermentation-AI#6` (Parent Map `#2`, unblocks `#12`)  
**Status:** Complete  
**Scope:** Primary-source technical evaluation of bioreactor sensor protocols, vendor software exports, LIMS/ELN APIs, Vietnam laboratory/GMP realities, and a vendor-neutral adapter + edge gateway architecture spanning MVP CSV ingestion (Months 1–4) through live Telemetry streaming and LIMS/ELN integration (Months 5–12).

---

## Executive Summary & Recommendation

BioFermentation AI must onboard heterogeneous laboratories across Vietnam—from university R&D benches running standalone glass fermenters with USB CSV exports to WHO-GMP pilot plants operating PLC-controlled stainless-steel skids and commercial or open-source LIMS/ELN suites—without locking into any single bioreactor or LIMS vendor.

**Core Architectural Recommendation:**

1. **Standardize on a single Canonical Ingestion Envelope (JSON Schema aligned with Allotrope Simple Model / QUDT units)** for both continuous `Telemetry` and discrete `Lab Sample` records, preserving raw source files/payloads with SHA-256 hashes in the immutable `Audit Trail`.
2. **Decouple all hardware and software behind two adapter interfaces**:
   - **`TelemetryAdapter`** (Phase 1: vendor CSV/Excel mapping profiles; Phase 2: read-only Edge Gateway speaking southbound **OPC-UA**, **Modbus TCP/RTU**, and optional **SiLA 2**, normalizing to northbound **MQTT 5.0 + Eclipse Sparkplug 3.0** over outbound-only TLS).
   - **`LimsElnAdapter`** (Phase 3: pluggable REST/Webhook/SFTP connectors prioritizing **eLabFTW v2** and **SENAITE JSON API** for Vietnam academic/public labs, **Benchling v2 + Webhooks** for modern biotech R&D, and **SFTP/CSV + REST** for GMP **LabWare / LabVantage** sites).
3. **Enforce strict read-only OT posture:** Edge gateways MUST NOT write setpoints back to bioreactor PLCs or SCADA servers. Process adjustments remain strictly `AI Proposal` artifacts requiring explicit `Domain Reviewer` approval and manual or GMP-governed execution by plant personnel, logged in the `Audit Trail`.

---

## 1. Integration Protocol & Data Standard Comparison

| Standard / Protocol | Layer & Transport | Serialization & Data Model | Discovery & Semantics | Security & Auth | Offline / Store-and-Forward | Bioreactor / Lab Coverage | Primary Source |
|---|---|---|---|---|---|---|---|
| **OPC-UA** (Core `OPC 10000` + Part 14 PubSub + **LADS** `OPC 30500`) | TCP (`opc.tcp://`), HTTPS, or Part 14 PubSub over MQTT/AMQP/UDP | Binary / JSON; rich hierarchical Address Space (Nodes, Objects, Historical Access); LADS adds Hardware & Functional lab views | Built-in Address Space browsing; LADS maps to FAIR / Allotrope dictionaries | Native X.509v3 certificates, SignAndEncrypt, RBAC | Supported via OPC-UA Historical Access (HA) or edge buffering | **Primary OT standard** for Sartorius MFCS 4, Eppendorf DASware, Getinge Lucullus, Infors `eve`, Siemens S7-1200 (FW ≥ V4.4) / S7-1500 | [OPC Foundation Reference](https://reference.opcfoundation.org/), [OPC UA LADS](https://opcua-lads.com/), [OPCFoundation/UA-Nodeset](https://github.com/OPCFoundation/UA-Nodeset) |
| **MQTT 5.0 + Eclipse Sparkplug 3.0** (`ISO/IEC 20237`) | TCP/TLS (port 8883) or WebSocket (`wss://`); outbound-only from Edge Node to Broker | Binary Protobuf (`spBv1.0`); standardized topic namespace (`spBv1.0/{group_id}/{msg_type}/{eon_id}/{device_id}`) | Self-describing `NBIRTH` / `DBIRTH` schemas with metric aliases, data types, and `bdSeq` session state | TLS 1.2/1.3 + mTLS client certs or username/token via broker (e.g., EMQX) | **First-class:** Edge Node buffers locally, replays `NBIRTH`/`DBIRTH`, then flushes queued `DDATA` with `is_historical = true` | **Primary northbound Edge-to-Cloud transport**; decouples lab OT networks from cloud ingestion | [OASIS MQTT 5.0 Spec](http://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html), [Eclipse Sparkplug Spec](https://github.com/eclipse/sparkplug) |
| **Modbus RTU / TCP** (+ Modbus/TCP Security) | RS-485 serial (RTU) or TCP port 502 (plain) / TCP port 802 (`mbap-s` TLS) | Raw 16-bit registers (Coils, Discrete Inputs, Holding/Input Registers); **no native timestamps, units, or float endianness standard** | None — requires per-device register map (address, scaling factor, word order) | **None in standard Modbus RTU/TCP**; optional TLS 1.2+ with X.509v3 mTLS in Modbus/TCP Security (rarely deployed on legacy PLCs) | None natively — polling gateway must timestamp and buffer locally | Legacy & low-cost Chinese/local PLC bioreactors (Bailun, Holves, Siemens/Delta/Mitsubishi PLCs), balances, mass flow controllers, pumps | [Modbus App Protocol V1.1b3](https://modbus.org/docs/Modbus_Application_Protocol_V1_1b3.pdf), [Modbus/TCP Security Spec](https://modbus.org/docs/MB-TCP-Security-v36_2021-07-30.pdf) |
| **SiLA 2** (Standardization in Lab Automation) | HTTP/2 + gRPC | Protocol Buffers (Protobuf) generated from XML Feature Definition Language (FDL) | Zero-conf mDNS discovery + self-hosted FDL describing Commands, Properties, Parameters, Errors | Mandatory TLS (self-signed or CA-issued); Authorization feature | Not designed for WAN store-and-forward; best inside lab LAN | Growing in modern benchtop lab automation, analytical instruments, liquid handlers, and Infors `eve` ecosystems | [SiLA 2 Base & Spec](https://gitlab.com/SiLA2/sila_base), [SiLA 2 GitLab](https://gitlab.com/SiLA2) |
| **Allotrope Simple Model (ASM)** | File / payload data format (transport-agnostic) | JSON + JSON Schema (`.schema.json` / `.embed.schema.json`) with QUDT units; bidirectional with HDF5/RDF Allotrope Data Models (ADM) | Formal technique-specific ontologies & schemas (pH, cell counting, plate readers, chromatography, absorbance) | Relies on transport/storage layer | N/A (file/document schema) | **Best semantic target for offline `Lab Sample` analytical files**; supported by Benchling's open-source `allotropy` Python library | [Allotrope ASM GitLab](https://gitlab.com/allotrope-public/asm), [Benchling Allotropy](https://github.com/Benchling-Open-Source/allotropy) |
| **Vendor REST / Webhook APIs** | HTTPS (HTTP/1.1 or HTTP/2) | JSON (OpenAPI 3.0 or JSON-RPC) | OpenAPI / Swagger schemas (eLabFTW, Benchling, Lucullus, `eve`) | OAuth 2.0, Bearer tokens, API keys, JWKS webhook signatures | Client retries / idempotency keys / polling cursors | Primary interface for **LIMS/ELN** systems (Benchling, eLabFTW, SENAITE, openBIS, LabWare, LabVantage) and high-tier PIMS (`eve`, Lucullus) | Vendor docs cited in Sections 2–3 |
| **CSV / Excel Flat Files** | Manual web upload, watched local folder, or SFTP drop | Delimited text (`.csv`/`.tsv`) or `.xlsx` | Ad-hoc vendor column headers; requires declarative mapping profiles | File-level checksums (SHA-256) + HTTPS/SFTP transport | Inherently offline-tolerant (batch upload after harvest or shift) | **Universal baseline (100% of labs)** — every bioreactor controller, HMI panel, and analytical instrument exports CSV/XLSX | Vendor export docs cited in Section 2 |

### Key Protocol Takeaways

- **OPC-UA vs. MQTT Sparkplug B:** They are complementary, not competing. **OPC-UA** (and **Modbus** for legacy PLCs) is the *southbound* protocol spoken inside the lab/plant OT VLAN between bioreactors/SCADA and a local Edge Gateway. **MQTT 5.0 + Eclipse Sparkplug 3.0** is the *northbound* protocol from the Edge Gateway out through firewalls to BioFermentation AI's cloud broker, giving outbound-only TLS connectivity, automatic birth/death state detection (`NBIRTH`/`DBIRTH`/`NDEATH`), compact Protobuf framing, and native `is_historical = true` store-and-forward replay after internet dropouts.
- **LADS (`OPC 30500`) & SiLA 2:** Adoption is strongest in newer European/US analytical instruments and modular lab automation. BioFermentation AI should support OPC-UA generic browsing first (covering 80%+ of modern bioreactors today), then add a lightweight LADS / SiLA 2 plugin when onboarding LADS- or SiLA 2-capable benchtop devices.
- **ASM (`Allotrope Simple Model`):** Use ASM JSON schemas and QUDT unit conventions as the semantic reference for offline `Lab Sample` ingestion (and reuse [`allotropy`](https://github.com/Benchling-Open-Source/allotropy) to parse plate readers, spectrophotometers, cell counters, and HPLC exports), rather than inventing proprietary analytical schemas.

---

## 2. Bioreactor Control Software Export & Streaming Patterns

### 2.1 Vendor Capability Matrix

| Vendor & Platform | Hardware Fleet | Real-Time / Programmatic Interface | Flat-File Export (MVP Path) | Underlying Historian / Notes | Primary Source |
|---|---|---|---|---|---|
| **Sartorius BioPAT MFCS 4** (transitioning to *Biobrain Supervise*) | Biostat B, B-DCU, Cplus, D-DCU, STR single-use | **OPC-UA Server** (Data Access + Historical Access + per-unit `$BatchID` context nodes); **MFCS 4 Web API / SimApi** (v4.9+); legacy OPC-DA on MFCS/win | CSV & Excel (`.xlsx`) batch evaluation reports from client UI or SQL historian queries | SQL Server historian; 21 CFR Part 11 audit trail; OPC-UA write-back exists (must be disabled/read-only for BioFermentation AI) | [Sartorius BioPAT MFCS](https://www.sartorius.com/biopatmfcs) |
| **Eppendorf DASware** (`control`, `connect`, `analyze`) & legacy **New Brunswick BioCommand** | DASbox, DASGIP Parallel, BioFlo 120 / 320 / 720, SciVario twin | **DASware connect** OPC-DA & **OPC-UA** gateway for DCS/historian integration; BioCommand provides legacy OPC compliance | Built-in Excel (`.xlsx`) / CSV export from `DASware control` / `analyze` and BioCommand trend exports | PostgreSQL / SQL Server backend; many Vietnamese university labs still run older New Brunswick BioFlo + BioCommand on Windows PCs | [Eppendorf DASware connect](https://www.eppendorf.com/en-US/Eppendorf-News/Product-Detail/DASware-connect-1367003), [Eppendorf Bioprocess Software](https://www.eppendorf.com/en-US/E-Support/Bioprocess-Software-40292/) |
| **Getinge Applikon** (**Lucullus PIMS** & legacy **BioXpert**) | my-Control, ez-Control, Applikon glass & SIP bioreactors | **Lucullus PIMS:** native **OPC-UA Server/Client** + **REST API** (local OpenAPI/Swagger) for Batch metadata, Telemetry, and reactor allocations; **Modbus** at peripheral controller layer | Structured CSV / Excel historical time-series exports across parallel Batches | Lucullus (with Securecell) uses Oracle DB & GMP eBR; legacy BioXpert labs rely primarily on CSV exports or OPC bridge | [Getinge Applikon / Lucullus](https://www.getinge.com/), [Securecell Lucullus](https://www.securecell.ch/) |
| **Infors HT `eve`** (and legacy IRIS) | Minifors 2, Labfors 5, Techfors-S, Multitron shakers, plus 3rd-party controllers (e.g., Sartorius DCU, Applikon) | **Built-in REST API**, **OPC-UA / OPC-DA**, and **SiLA 2** / open lab instrument ecosystem integration | Native CSV & Excel (`.xlsx`) Batch reports, process curves, and offline analytical tables | Vendor-agnostic web-based bioprocess platform; REST API supports pulling Batch Telemetry cleanly | [Infors HT eve](https://www.infors-ht.com/en/software/eve/) |
| **Chinese & Local PLC Bioreactors** (e.g., **Bailun BLBIO**, **Holves HF-Control**, Eastbio / custom stainless steel tanks) | Benchtop glass to 100 L–50,000 L pilot/production stainless-steel fermenters | **Siemens S7-1200** (native OPC-UA server in FW ≥ V4.4 + **Modbus TCP**) & **S7-1500** (native OPC-UA + Modbus TCP); older/budget HMIs (MCGS, Delta, Mitsubishi) expose **Modbus RTU/TCP** or S7comm | USB flash-drive CSV/XLS dumps from touchscreen HMI panel or Windows SCADA software | Very common in Vietnam pilot plants, agri-biotech, enzyme/probiotic factories, and cost-constrained university scale-up labs | [Siemens S7 OPC-UA](https://www.siemens.com/), [Bailun Bioreactor](https://www.bailunbioreactor.com/), [Holves Bioreactors](https://www.holves.com/) |

### 2.2 Common CSV / Excel Export Quirks (Critical for Phase 1 MVP)

Real-world bioreactor exports rarely arrive as clean, flat CSV tables. Phase 1 CSV/Excel parsers MUST handle five recurring failure modes:

1. **Multi-block headers & metadata preambles:** MFCS, BioXpert, and DASware exports often place 5–25 rows of Batch metadata (vessel name, start timestamp, operator, recipe) above the time-series header row, followed by a separate units row (`°C`, `%`, `rpm`, `L/min`, `pH`).
2. **Locale formatting mismatches:** European software (Sartorius, Infors, Applikon, Eppendorf DE locale) frequently exports semicolon (`;`) delimiters with comma decimals (`37,25`), whereas US/Asian exports use comma delimiters with dot decimals (`37.25`) and UTF-8 BOM or Windows-1252/GBK encodings (especially on Chinese PLC HMIs).
3. **Relative elapsed time vs. absolute timestamps:** Many bioreactor exports record process time as `00:15:00` or fractional hours (`12.5 h`) relative to inoculation rather than ISO-8601 UTC timestamps, requiring combination with the Batch `inoculated_at` timestamp and explicit timezone (`Asia/Ho_Chi_Minh`, UTC+7).
4. **Irregular sampling rates & sparse columns:** Online probes log every 1–60 seconds while balance weights, off-gas analyzers, and manual offline `Lab Sample` rows appear sparsely in the same sheet, producing `NaN`/blank cells that must NOT be coerced to `0`.
5. **Inconsistent tag names & units:** Dissolved oxygen may appear as `DO`, `pO2`, `dO2`, `O2_sat`, or `% air sat`; aeration as `L/min`, `SLPM`, or `vvm`. Mapping profiles must bind source columns to canonical parameter keys and QUDT unit codes with explicit conversion factors.

---

## 3. LIMS & ELN Connector Matrix

| Platform | Category & License | Primary API & SDK | Event / Sync Pattern | Entity Mapping to BioFermentation AI Canonical Model | Fit in Vietnam Landscape | Primary Source |
|---|---|---|---|---|---|---|
| **eLabFTW** | Open-source ELN + lightweight inventory (AGPLv3, self-hosted Docker) | **REST API v2** (OpenAPI 3.0 at `/api/v2/`); official Python client [`elabapi-python`](https://pypi.org/project/elabapi-python/); FAIR **RO-Crate** export | Scheduled REST polling (by `modified_at`) + API push for attachments/metadata | `/experiments` → `Experiment` / `Batch` narrative; `/items` (Resources) → `Strain` bank & media stocks; `/uploads` → raw `Lab Sample` / CSV files + `Audit Trail` provenance | **High** in Vietnam universities & public research institutes (zero license fee, easy on-prem Docker deploy) | [eLabFTW API Docs](https://doc.elabftw.net/api.html), [elabftw/elabapi-python](https://github.com/elabftw/elabapi-python) |
| **SENAITE LIMS** (successor to Bika LIMS) | Open-source LIMS (GPLv2, Python/Plone/Zope, self-hosted) | **`senaite.jsonapi`** RESTful JSON API (`/<site>/@@API/senaite/v1/`); HTTP Basic / cookie auth; `/search`, `/sample`, `/analysisrequest`, `/worksheet` | Scheduled REST polling filtered by `review_state=published` & modification timestamp | `AnalysisRequest` / `Sample` → `Lab Sample` (linked via Batch barcode/ID); `AnalysisService` → canonical analytical parameter (`OD600`, biomass, `Target Product` titer) | **High** in public testing labs, VILAS/ISO 17025 QC labs, agri-biotech & emerging-market LIMS deployments | [senaite/senaite.jsonapi](https://github.com/senaite/senaite.jsonapi), [senaite.jsonapi Docs](https://senaitejsonapi.readthedocs.io/) |
| **Benchling** | Commercial Cloud R&D Platform (ELN + Registry + LIMS) | **REST API v2**, official Python SDK [`benchling-sdk`](https://docs.benchling.com/), SQL Warehouse | **Webhooks** (thin event payloads verified via **JWKS** signatures) or **AWS EventBridge** (hydrated payloads) declared in App Manifest | Registry Custom Entities → `Strain` & `Target Product`; Notebook Entries → `Experiment` / `Batch`; `Assay Results` → `Lab Sample` | **Medium-High** in VC-backed / multinational biotech startups & foreign-invested R&D centers in Vietnam | [Benchling Developer Docs](https://docs.benchling.com/) |
| **openBIS** (ETH Zurich) | Open-source ELN-LIMS / RDM (Apache 2.0, self-hosted) | **v3 JSON-RPC API** over HTTPS; official Python wrapper **`pyBIS`** | Scheduled `pyBIS` polling / ETL sync of Samples & DataSets | `Experiment` / Collection → `Experiment`; `Sample` → `Strain` / `Batch` / `Lab Sample`; `DataSet` → raw instrument files | **Low-Medium** (academic genomics / systems biology groups with dedicated IT support) | [openBIS Source & Docs](https://sissource.ethz.ch/sispub/openbis), [openBIS Documentation](https://confluence.id.ethz.ch/display/openBISDoc/Home) |
| **LabWare LIMS / LabVantage** | Enterprise GMP Commercial LIMS | **LabWare Integration Platform (LIP)** REST/JSON API; **LabVantage REST Web Services** (`/rest/v1`, Bearer/Basic auth); legacy SOAP/flat-file interfaces | Enterprise sites often restrict direct API access and mandate **validated SFTP/CSV drop-folder exchange** or read-only REST views | Approved QC `Sample` & `Test` records → `Lab Sample` (with LIMS sample ID & release timestamp recorded in `Audit Trail`) | **Medium** in large Vietnamese WHO-GMP / EU-GMP pharmaceutical & vaccine manufacturers | [LabWare](https://www.labware.com/), [LabVantage](https://www.labvantage.com/) |

---

## 4. Vietnam Laboratory & Biomanufacturing Landscape

Designing for Vietnam's real operational constraints avoids building an over-engineered cloud-only integration stack that fails at customer sites:

1. **Institutional Tiers & Hardware Heterogeneity:**
   - **Public Research Institutes & Universities** (e.g., **Vietnam Academy of Science and Technology — VAST**, **Institute of Biotechnology — IBT**, Institute of Tropical Biology, national universities such as VNU/HUST/Can Tho): Operate mixed fleets combining donor-funded Western benchtop bioreactors (legacy New Brunswick BioFlo/BioCommand, Sartorius Biostat, Eppendorf, Applikon) alongside budget Chinese glass/stainless-steel fermenters (Bailun, Holves). Digitalization is predominantly Excel/USB-based; where ELN/LIMS exists or is being introduced, zero-license self-hosted tools (**eLabFTW**, **SENAITE**) strongly outperform expensive per-seat US SaaS.
   - **Accredited Analytical & QC Labs (VILAS / ISO/IEC 17025):** Under the Bureau of Accreditation (BoA, Ministry of Science and Technology), laboratories accredited to **ISO/IEC 17025** via **VILAS** require strict sample chain-of-custody, instrument calibration traceability, and unalterable raw analytical records when reporting `Lab Sample` titers, purity, or microbiological analyses.
   - **Commercial Pharma, Vaccine, & Industrial Fermentation Plants (WHO-GMP / Circular 35/2018/TT-BYT):** Vietnam's Ministry of Health **Circular No. 35/2018/TT-BYT** mandates **WHO-GMP** (with leading exporters pursuing EU-GMP / PIC/S) for pharmaceutical products, vaccines, biologicals, and fermentation-derived active ingredients. Meanwhile, agri-biotech, feed-enzyme, and probiotic producers run 1,000 L–50,000 L Chinese/local PLC fermenters (Siemens S7-1200/1500, Modbus).
2. **Network & OT Security Realities:**
   - GMP and pilot-scale facilities isolate bioreactor PLCs and SCADA servers on **air-gapped or firewall-segmented OT VLANs** with **zero inbound ports allowed** from the internet.
   - University and regional pilot labs frequently experience **intermittent Wi-Fi / WAN drops** during 48–168 hour `Batch` executions, making local **non-volatile store-and-forward buffering** non-negotiable for Phase 2 live streaming.
3. **Data Integrity & Human-in-the-Loop Governance:**
   - Under WHO-GMP / ALCOA+ expectations, raw CSV files, live `Telemetry` frames, and imported `Lab Sample` records must carry immutable provenance (file SHA-256, source system ID, ingestion timestamp, parser version) in the `Audit Trail`.
   - Plant QA/engineering teams will reject any AI system requesting write permissions to PLC setpoints. Strictly **read-only OT integration** paired with `Domain Reviewer`-approved `AI Proposal` workflows removes the largest regulatory and enterprise procurement barrier.

---

## 5. Recommended Vendor-Neutral Adapter & Edge Gateway Architecture

### 5.1 System Topology

```mermaid
flowchart LR
    subgraph OT["Lab / Plant OT Network (Read-Only, No Inbound Ports)"]
        B1["Western Bioreactors\n(MFCS 4 / DASware / Lucullus / eve)"]
        B2["Chinese / Local PLC Skids\n(Siemens S7-1200/1500, Bailun, Holves)"]
        B3["Benchtop Instruments\n(SiLA 2 / OPC-UA LADS / USB CSV)"]
        GW["BioFermentation Edge Gateway\n(Docker: NeuronEX or Python asyncua+pymodbus)\n+ Local SQLite WAL Store-and-Forward"]
        B1 -->|"OPC-UA (Read-Only) / REST"| GW
        B2 -->|"OPC-UA / Modbus TCP-RTU"| GW
        B3 -->|"SiLA 2 / Watched Folder"| GW
    end

    subgraph LIMS["External Lab Software (Cloud or On-Prem)"]
        L1["eLabFTW v2 / SENAITE / openBIS"]
        L2["Benchling v2 (REST + Webhooks)"]
        L3["LabWare / LabVantage (REST / SFTP)"]
    end

    subgraph CORE["BioFermentation AI Platform"]
        CSV["Phase 1: Web CSV/XLSX Uploader\n+ Vendor Mapping Profiles + allotropy"]
        MQ["Phase 2: MQTT 5.0 Broker (EMQX)\nEclipse Sparkplug 3.0 (TLS 1.3)"]
        LC["Phase 3: LIMS/ELN Connector Service\n(Pluggable LimsElnAdapter)"]
        ENV["Canonical Ingestion Pipeline\n(ASM/QUDT Normalizer + Deduplicator)"]
        TS[("Time-Series Telemetry Store")]
        REL[("Core Domain DB\nStrain, Experiment, Batch, Lab Sample")]
        AUD[("Immutable Audit Trail\n& Raw Object Archive")]
        AI["AI Analysis & AI Proposal Engine\n(Domain Reviewer Sign-Off)"]

        CSV --> ENV
        MQ --> ENV
        LC --> ENV
        ENV --> TS
        ENV --> REL
        ENV --> AUD
        TS --> AI
        REL --> AI
        AI -->|"Approved Proposals & Reports"| AUD
    end

    GW -->|"Outbound-Only TLS 1.3\nSparkplug B (NBIRTH/DBIRTH/DDATA\n+ is_historical backfill)"| MQ
    B3 -.->|"Phase 1 Manual Upload"| CSV
    L1 <-->|"REST API Pull / Read-Only Link Push"| LC
    L2 <-->|"Webhook (JWKS) + REST v2"| LC
    L3 <-->|"REST / SFTP CSV Drop"| LC
```

### 5.2 Canonical Ingestion Envelope

Every adapter—whether Phase 1 CSV parser, Phase 2 Edge Gateway, or Phase 3 LIMS connector—emits records conforming to one versioned Canonical Ingestion Envelope before entering BioFermentation AI storage:

```json
{
  "schema_version": "1.0.0",
  "record_type": "telemetry | lab_sample",
  "tenant_id": "org_vast_ibt",
  "experiment_id": "exp_2026_014",
  "batch_id": "batch_2026_014_r02",
  "strain_code": "BSUB-VN-042",
  "target_product_code": "ALPHA-AMYLASE",
  "source": {
    "adapter_type": "csv_profile | opcua_sparkplug | modbus_sparkplug | sila2 | elabftw | senaite | benchling | allotropy",
    "vendor_profile": "sartorius_mfcs4_v1",
    "device_id": "biostat_b_02",
    "source_record_id": "sha256:9f86d081...",
    "is_historical": false
  },
  "observed_at_utc": "2026-06-15T08:30:00Z",
  "elapsed_hours": 14.5,
  "measurements": [
    {
      "canonical_key": "dissolved_oxygen",
      "value": 34.8,
      "unit_qudt": "PERCENT",
      "raw_tag": "pO2_PV",
      "quality": "GOOD"
    }
  ],
  "audit_provenance": {
    "ingested_at_utc": "2026-06-15T08:30:02Z",
    "raw_artifact_uri": "s3://audit-raw/org_vast_ibt/batch_2026_014_r02/mfcs_export.csv",
    "raw_sha256": "9f86d081884c7d659a2feaa0c55ad015...",
    "parser_version": "adapter-csv@1.2.0"
  }
}
```

### 5.3 Phased Rollout Plan

#### Phase 1 — MVP (Months 1–4): Zero-Hardware CSV/Excel + Manual Ingestion
- **Declarative Vendor Mapping Profiles (YAML/JSON):** Ship pre-built parser profiles for Sartorius MFCS, Eppendorf DASware / BioCommand, Applikon BioXpert / Lucullus, Infors `eve`, and a Generic Chinese PLC HMI CSV profile, plus an interactive column-mapping UI that lets a scientist save custom lab profiles once and reuse them across Batches.
- **Analytical `Lab Sample` Parsing:** Integrate Benchling's open-source [`allotropy`](https://github.com/Benchling-Open-Source/allotropy) library on the backend to convert supported spectrophotometer, plate reader, pH meter, and cell counter files directly into ASM-aligned `Lab Sample` records, alongside a clean manual-entry / Excel template workflow for OD600, dry cell weight, substrate, and `Target Product` titer.
- **Immutable Provenance:** Store every uploaded raw file verbatim in object storage with its SHA-256 digest linked in the `Audit Trail`, plus automatic locale detection (delimiter/decimal), UTF-8/GBK/Windows-1252 decoding, and UTC+7 → UTC normalization.

#### Phase 2 — Real-Time Bioreactor Telemetry (Months 5–8): Read-Only Edge Gateway + Sparkplug B
- **Edge Gateway Stack (Two Deployment Options Sharing the Same Northbound Contract):**
  - *Option A — Industrial / Pilot Plant:* **EMQX Neuron / NeuronEX** ([`emqx/neuron`](https://github.com/emqx/neuron)) running as a lightweight Docker container on an industrial mini-PC or SCADA host, giving production-tested southbound drivers for OPC-UA, Modbus TCP/RTU, and Siemens S7, publishing Sparkplug B northbound.
  - *Option B — R&D / Custom Lab Agent:* Lightweight open-source Python edge container built on [`FreeOpcUa/opcua-asyncio`](https://github.com/FreeOpcUa/opcua-asyncio) (`asyncua`), [`pymodbus-dev/pymodbus`](https://github.com/pymodbus-dev/pymodbus), and `paho-mqtt` + Protobuf ([`eclipse-tahu/tahu`](https://github.com/eclipse-tahu/tahu) schemas) with a local **SQLite WAL store-and-forward queue** (7+ days offline capacity). Ideal where labs need custom CSV watched-folder tailing, Infors `eve` / Lucullus REST polling, or **SiLA 2** / **OPC-UA LADS** ([`opcua-lads/lads-client-py`](https://github.com/opcua-lads/lads-client-py)) adapters.
- **Northbound Broker & Backfill Semantics:** Deploy an **EMQX** MQTT 5.0 broker accepting **outbound-only TLS 1.3** connections (mTLS client certificates per edge node) using **Eclipse Sparkplug 3.0** (`spBv1.0/{tenant_id}/{msg_type}/{site_gateway_id}/{bioreactor_id}`). On reconnect, the gateway publishes fresh `NBIRTH`/`DBIRTH` certificates and drains queued offline points with `is_historical = true` so live dashboards and anomaly detectors are never polluted by stale catch-up frames.
- **Batch Context Binding:** Automatically bind incoming `Telemetry` streams to an active `Batch` via SCADA `$BatchID` OPC-UA nodes where available (e.g., MFCS 4, Lucullus) or via explicit operator "Start / Stop Batch" binding in the BioFermentation AI UI for dumb PLC/Modbus vessels.

#### Phase 3 — LIMS & ELN Integration (Months 9–12): Pluggable Connector Framework
Implement a uniform `LimsElnAdapter` interface (`pull_strains`, `pull_lab_samples`, `link_experiment`, `push_approved_report`) with incremental watermark cursors and idempotent upserts:
1. **Tier 1 (Vietnam Academic & Public Lab Priority):**
   - **eLabFTW v2 Adapter** (`elabapi-python`): Pull `Experiment` metadata and `Strain` resource entries; push `Domain Reviewer`-approved `AI Proposal` reports back as immutable PDF/JSON attachments with `Audit Trail` hashes.
   - **SENAITE Adapter** (`senaite.jsonapi`): Poll `review_state=published` QC `AnalysisRequest` records mapped by `Batch` barcode into verified `Lab Sample` rows.
2. **Tier 2 (Commercial Biotech R&D):**
   - **Benchling v2 Adapter** (`benchling-sdk` + JWKS-verified Webhooks): Subscribe to `Assay Results` and Registry entity events for near-real-time `Strain` and `Lab Sample` sync.
3. **Tier 3 (Enterprise GMP Plants):**
   - **LabWare / LabVantage Adapter:** Support both native REST APIs (`/rest/v1` / LIP) and a **validated SFTP + CSV/ASM drop-folder mode** for QA-controlled facilities that forbid direct inbound/outbound LIMS API calls.

### 5.4 Security, Data Integrity & Governance Guardrails

- **Strictly Read-Only OT Credentials:** OPC-UA sessions and Modbus polls use read-only service accounts and never invoke `Write` services or Modbus write function codes (`05`, `06`, `15`, `16`).
- **Zero Inbound OT Firewall Rules:** Edge gateways initiate outbound TCP/443 or TCP/8883 TLS connections only; no VPN backdoor or inbound port forwarding into lab/plant networks.
- **ALCOA+ & Audit Trail Traceability:** Every `Telemetry` point, `Lab Sample`, and `AI Proposal` retains cryptographic provenance back to raw file hash / Edge Node certificate / LIMS record ID, plus the `Domain Reviewer`'s timestamped approval or rejection decision.

---

## 6. Open Questions Handed to Architecture Issue #12

1. **Multi-tenant EMQX & Time-Series Pipeline Sizing:** Should Phase 2 terminate Sparkplug B messages in a managed EMQX broker feeding directly into the chosen time-series store (from Research Issue #5) via a lightweight Rust/Go/Python ingestion worker, or through a durable queue (NATS JetStream / Kafka / Redis Streams)?
2. **On-Premise / Hybrid Deployment Mode:** Will Vietnamese GMP pharma or VAST institutional customers require a fully on-premise deployment bundle (Docker Compose / k3s) where both the broker and BioFermentation AI backend run inside the customer's intranet?
3. **Edge Gateway Packaging & Fleet Ops:** How will signed edge-gateway updates, X.509 mTLS certificate rotation, and remote Modbus/OPC-UA tag-map configuration be distributed to non-IT lab technicians?

---

## 7. Primary Source References

1. **OPC Foundation — OPC UA Specification Reference (OPC 10000 series incl. Part 14 PubSub):** https://reference.opcfoundation.org/
2. **OPC Foundation & Spectaris — OPC UA LADS (OPC 30500, Laboratory and Analytical Device Standard):** https://opcua-lads.com/ and https://github.com/OPCFoundation/UA-Nodeset
3. **OPC UA LADS Python Client:** https://github.com/opcua-lads/lads-client-py
4. **OASIS — MQTT Version 5.0 Official Specification:** http://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html
5. **Eclipse Foundation — Eclipse Sparkplug 3.0 Specification (`ISO/IEC 20237`):** https://github.com/eclipse/sparkplug
6. **Eclipse Tahu — Sparkplug Reference Implementations:** https://github.com/eclipse-tahu/tahu
7. **Modbus Organization — Modbus Application Protocol Specification V1.1b3:** https://modbus.org/docs/Modbus_Application_Protocol_V1_1b3.pdf
8. **Modbus Organization — Modbus/TCP Security Protocol Specification:** https://modbus.org/docs/MB-TCP-Security-v36_2021-07-30.pdf
9. **SiLA Consortium — SiLA 2 Base & Feature Definitions:** https://gitlab.com/SiLA2/sila_base and https://gitlab.com/SiLA2
10. **Allotrope Foundation — Allotrope Simple Model (ASM) Public Schemas:** https://gitlab.com/allotrope-public/asm
11. **Benchling Open Source — `allotropy` (Instrument File to ASM Python Library):** https://github.com/Benchling-Open-Source/allotropy
12. **FreeOpcUa — `opcua-asyncio` (`asyncua`) Python Library:** https://github.com/FreeOpcUa/opcua-asyncio
13. **PyModbus — Async Modbus TCP/RTU Python Stack:** https://github.com/pymodbus-dev/pymodbus
14. **EMQX Neuron / NeuronEX — Industrial Edge Gateway:** https://github.com/emqx/neuron
15. **Sartorius — BioPAT MFCS / Biobrain Supervise:** https://www.sartorius.com/biopatmfcs
16. **Eppendorf — DASware connect & Bioprocess Software:** https://www.eppendorf.com/en-US/Eppendorf-News/Product-Detail/DASware-connect-1367003 and https://www.eppendorf.com/en-US/E-Support/Bioprocess-Software-40292/
17. **Getinge Applikon & Securecell — Lucullus PIMS:** https://www.getinge.com/ and https://www.securecell.ch/
18. **Infors HT — `eve` Bioprocess Platform Software:** https://www.infors-ht.com/en/software/eve/
19. **Benchling — Developer Documentation (REST API v2, Webhooks, Events, Python SDK):** https://docs.benchling.com/
20. **eLabFTW — REST API v2 Documentation & Python Client:** https://doc.elabftw.net/api.html and https://github.com/elabftw/elabapi-python
21. **SENAITE LIMS — `senaite.jsonapi` Repository & Documentation:** https://github.com/senaite/senaite.jsonapi and https://senaitejsonapi.readthedocs.io/
22. **ETH Zurich — openBIS v3 API & `pyBIS` Documentation:** https://sissource.ethz.ch/sispub/openbis and https://confluence.id.ethz.ch/display/openBISDoc/Home
23. **LabWare & LabVantage — Enterprise LIMS Integration Platforms:** https://www.labware.com/ and https://www.labvantage.com/
24. **Vietnam Regulatory & Institutional Context:** Vietnam Academy of Science and Technology (VAST) / Institute of Biotechnology (IBT) (https://vast.gov.vn/), Bureau of Accreditation VILAS ISO/IEC 17025, and Vietnam Ministry of Health Circular No. 35/2018/TT-BYT on WHO-GMP for pharmaceuticals and biologicals.
