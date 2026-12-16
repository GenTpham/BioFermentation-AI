# BioFermentation AI

Domain glossary for BioFermentation AI, a software platform supporting biological fermentation research, analysis, forecasting, and process optimization for R&D laboratories and biotechnology enterprises in Vietnam.

## Language

### Organization & Equipment

**Organization**:
The top-level customer tenant—such as a university, research institute, or biotechnology enterprise—that forms the hard boundary for data isolation, shared catalogs, and governance.
_Avoid_: Tenant, account, company, workspace

**Lab**:
An operational research or pilot unit within an Organization that groups team members, Vessels, and Experiments.
_Avoid_: Team, department, group, site

**Vessel**:
A physical shake flask, benchtop bioreactor, or pilot fermenter in which a Batch is executed, defined by its vessel class, working volume, and controller profile.
_Avoid_: Equipment, tank, fermenter, reactor, machine

**Media Formulation**:
A versioned nutrient composition specifying basal medium and optional fed-batch feed ingredients prepared for a Batch.
_Avoid_: Recipe, broth, formula, feed mix

### Biological Entities

**Strain**:
A specific microbial organism maintained by an organization, identified by its strain code, species, origin, storage conditions, and biological profile.
_Avoid_: Culture, bug, organism, microbe

**Target Product**:
The desired biological output of a fermentation process, such as an enzyme, antibiotic, organic acid, or biomass yield.
_Avoid_: Output, compound, yield target

### Experimental Structure

**Experiment**:
A research campaign with a shared scientific objective (such as media optimization or Design of Experiments) that groups one or more related Batches.
_Avoid_: Project, study, trial, campaign

**Batch**:
A single fermentation execution conducted in a specific shake flask or bioreactor with defined initial parameters, continuous Telemetry, and discrete Lab Samples.
_Avoid_: Run, lot, culture, fermentation

**Telemetry**:
Time-series sensor readings recorded throughout a Batch, including pH, temperature, dissolved oxygen (DO), agitation speed (RPM), aeration, and feed rate.
_Avoid_: Logs, metrics, sensor dump, stream data

**Lab Sample**:
A discrete offline measurement taken from a Batch at a specific timestamp, such as optical density (OD), dry cell weight (biomass), substrate concentration, or Target Product titer.
_Avoid_: Assay, reading, lab result, datapoint

**Elapsed Fermentation Time (EFT)**:
The biological time coordinate of a Batch measured relative to its inoculation timestamp, enabling cross-Batch comparison regardless of calendar date (negative values represent pre-inoculation preparation).
_Avoid_: Runtime, age, duration, batch clock

**Batch Event**:
A discrete, timestamped operational or biological milestone recorded on a Batch timeline—such as inoculation, induction, feed start or shift, antifoam bolus, probe calibration, contamination alert, or harvest.
_Avoid_: Annotation, milestone, comment, log entry

### Data Ingestion & Integrations

**Ingestion Job**:
An immutable record of a single data ingestion session—whether a file upload, manual entry, bounded `Edge Gateway` stream session, or `Integration Connector` sync—that preserves raw source artifacts, checksums, validation outcomes, and its provenance link to the `Audit Trail`.
_Avoid_: Upload, import batch, file load, sync run

**Mapping Profile**:
A reusable template mapping a specific bioreactor controller export, spreadsheet layout, or `Vessel` sensor tag map (columns/tags, units, locale, and timestamps) to canonical fermentation parameters.
_Avoid_: Parser config, import template, column map

**Edge Gateway**:
A strictly read-only software agent deployed inside a `Lab` or plant network that collects `Telemetry` from `Vessel` controllers, buffers readings offline, and streams them outbound to BioFermentation AI.
_Avoid_: IoT box, collector, bridge, PLC agent

**Integration Connector**:
A configured `Organization`- or `Lab`-scoped link between BioFermentation AI and an external LIMS or ELN for inbound catalog and `Lab Sample` synchronization and approved-only outbound report delivery.
_Avoid_: Plugin, sync script, ETL job, webhook bot

### Roles & Access

**Org Admin**:
An `Organization`-level administrator responsible for managing `Organization` settings, `Lab`s, user memberships, authentication policies, and shared `Strain` and `Target Product` catalogs.
_Avoid_: Superuser, tenant admin, owner, account admin

**Auditor**:
An `Organization`-level read-only oversight role with visibility into `Audit Trail` records, `AI Proposal` history, and compliance exports, without permission to mutate data or approve proposals.
_Avoid_: Inspector, QA viewer, compliance user

**Domain Reviewer**:
An authorized `Lab`-level fermentation specialist or lab lead responsible for evaluating, approving, or rejecting `AI Proposal`s before they are acted upon or published, and managing `Lab` `Vessel`s and `Mapping Profile`s.
_Avoid_: Approver, admin, validator, sign-off user

**Researcher**:
A `Lab`-level fermentation scientist who designs `Experiment`s, manages `Batch`es and `Media Formulation`s, runs analytics, ingests data, and drafts or submits `AI Proposal`s for review.
_Avoid_: Scientist, analyst, editor, member

**Lab Operator**:
A `Lab`-level technician authorized to execute `Ingestion Job`s and record `Lab Sample`s and `Batch Event`s without modifying `Experiment` designs or submitting `AI Proposal`s.
_Avoid_: Technician, data entry, uploader, contributor

**Viewer**:
A `Lab`-level read-only user who can inspect assigned `Lab` `Experiment`s, `Batch`es, and approved outputs without making changes.
_Avoid_: Guest, observer, read-only user

### Governance & AI Oversight

**AI Proposal**:
A structured, evidence-backed recommendation generated by the system from provided data—such as parameter adjustments, experimental designs, deviation root-cause analyses, or technical reports—that has no operational authority until formally approved.
_Avoid_: Suggestion, AI advice, auto-action, prescription

**Audit Trail**:
An immutable, timestamped record linking data provenance, AI model inputs/outputs, and Domain Reviewer approval or rejection decisions for accountability and regulatory traceability.
_Avoid_: History log, activity feed, changelog

**Knowledge Document**:
An `Organization`- or `Lab`-scoped uploaded reference document—such as a standard operating procedure (SOP), fermentation protocol, scientific paper, or approved historical report—indexed for retrieval with an explicit version lifecycle (`active`, `superseded`, `archived`).
_Avoid_: File, attachment, KB item, wiki doc

**Evidence Snapshot**:
An immutable, hash-verified bundle of exact source citations (`Batch` `Telemetry` windows, `Lab Sample`s, `Knowledge Document` chunks, and analytical model versions) collected during an AI execution and bound to an `AI Proposal` for grounding verification and staleness detection.
_Avoid_: Context pack, sources list, prompt context

**Assistant Thread**:
A `Lab`-scoped interactive conversation between a user and the AI Assistant, optionally pinned to an `Experiment`, `Batch`es, or `Knowledge Document`s, whose informational turns remain separate from governed `AI Proposal`s.
_Avoid_: Chat room, session, prompt history

### Analytics & Modeling

**Model Cohort**:
The strict comparability boundary—`(Lab, Strain, Target Product, fermentation_mode, vessel_class)`—defining which historical `Batch`es may be pooled to train a forecasting or multivariate monitoring model.
_Avoid_: Dataset, training pool, bucket

**Golden Batch Envelope**:
A curated reference trajectory and statistical control corridor derived from `Domain Reviewer`- or `Researcher`-selected reference `Batch`es within the same `Model Cohort`, used to detect biological or operational deviations.
_Avoid_: Ideal curve, template run, baseline band

**Model Version**:
An immutable, versioned analytical or predictive model artifact trained on a recorded set of `Batch`es within a `Model Cohort`, retaining its validation metrics and calibration bounds for reproducible `Audit Trail` provenance.
_Avoid_: Model file, weights, predictor

**Forecast Run**:
A timestamped execution of a `Model Version` against a target `Batch` producing outcome estimates, calibrated uncertainty intervals, and out-of-domain status, distinct from an actionable `AI Proposal`.
_Avoid_: Prediction, inference job, forecast
