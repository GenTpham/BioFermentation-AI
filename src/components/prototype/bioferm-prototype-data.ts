"use client"

import { useCallback, useState } from "react"

export type ModuleId =
  | "overview"
  | "strains"
  | "batches"
  | "monitoring"
  | "analysis"
  | "assistant"
  | "reports"

export type UserRole =
  | "Domain Reviewer"
  | "Researcher"
  | "Lab Operator"
  | "Auditor"

export type ProposalStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "rejected"
  | "superseded"

export type ProposalType =
  | "parameter_adjustment"
  | "deviation_diagnosis"
  | "doe_plan"
  | "technical_report"

export interface CitationRef {
  id: string
  kind: "telemetry" | "lab_sample" | "sop" | "model" | "batch"
  label: string
  snippet: string
  verified: boolean
}

export interface AIProposal {
  id: string
  version: number
  supersedesId?: string
  type: ProposalType
  title: string
  summary: string
  batchId?: string
  experimentId?: string
  status: ProposalStatus
  createdBy: string
  createdAt: string
  evidenceHash: string
  staleEvidence: boolean
  staleReason?: string
  modelRef?: string
  recommendedAction: string
  expectedDelta?: string
  citations: CitationRef[]
  decisionBy?: string
  decisionAt?: string
  decisionRationale?: string
}

export interface AuditEvent {
  id: string
  timestamp: string
  actor: string
  role: UserRole
  action: string
  target: string
  hashPrefix: string
  prevHashPrefix: string
  detail: string
}

export interface BatchRecord {
  id: string
  experimentId: string
  strainCode: string
  targetProduct: string
  vesselCode: string
  vesselClass: "benchtop_bioreactor" | "shake_flask"
  mode: "fed-batch" | "batch"
  mediaFormulation: string
  status: "running" | "harvested" | "planned" | "contaminated"
  eftHours: number
  titerGL: number | null
  od600: number | null
  oodStatus: "in_domain" | "ood_alert" | "excluded"
  t2Score?: number
  speScore?: number
  isGoldenRef?: boolean
  ingestionSource: string
}

export interface StrainRecord {
  code: string
  species: string
  targetProduct: string
  origin: string
  storage: string
  activeMedia: string
  cleanBatches: number
  cohortTier: "<5 (Analytics only)" | "5–14 (Exploratory)" | "15+ (Full ML + MAPIE)"
}

export interface KnowledgeDoc {
  id: string
  code: string
  title: string
  scope: "Organization" | "Lab"
  version: string
  status: "active" | "superseded" | "archived"
  updatedAt: string
  chunksIndexed: number
}

export interface TelemetryPoint {
  eft: number
  doPct: number
  ph: number
  tempC: number
  rpm: number
  feedMlH: number
  goldenDoMin: number
  goldenDoMax: number
  goldenDoMed: number
  goldenPhMin: number
  goldenPhMax: number
  t2: number
  oodDoPct: number
  oodPh: number
  oodT2: number
}

export interface BatchEventMarker {
  eft: number
  type: "inoculation" | "feed_start" | "induction" | "sample" | "alert"
  label: string
  detail: string
}

export interface LabSamplePoint {
  eft: number
  batchId: string
  od600: number
  titerGL: number
  rawUnit: string
  canonicalUnit: string
  contamination: "negative" | "pending" | "confirmed"
}

export interface AssistantTurn {
  id: string
  role: "user" | "assistant"
  timestamp: string
  text: string
  pinnedContext?: string[]
  toolsUsed?: { name: string; status: "done" | "queued"; summary: string }[]
  citations?: CitationRef[]
  linkedProposalId?: string
  refusalMode?: "missing_data"
}

export const MODULES: {
  id: ModuleId
  shortLabel: string
  label: string
  enLabel: string
  group: "operations" | "intelligence" | "governance"
}[] = [
  {
    id: "overview",
    shortLabel: "Tổng quan",
    label: "Tổng quan Lab",
    enLabel: "Overview Dashboard",
    group: "operations",
  },
  {
    id: "strains",
    shortLabel: "Chủng & SP",
    label: "Chủng & Sản phẩm",
    enLabel: "Strain & Product",
    group: "operations",
  },
  {
    id: "batches",
    shortLabel: "Batch",
    label: "Quản lý Batch",
    enLabel: "Batch Management",
    group: "operations",
  },
  {
    id: "monitoring",
    shortLabel: "Giám sát",
    label: "Giám sát Quá trình",
    enLabel: "Process Monitoring",
    group: "intelligence",
  },
  {
    id: "analysis",
    shortLabel: "ML & DoE",
    label: "Phân tích AI & Dự báo",
    enLabel: "AI Analysis & Forecasting",
    group: "intelligence",
  },
  {
    id: "assistant",
    shortLabel: "Trợ lý AI",
    label: "Trợ lý AI Tiếng Việt",
    enLabel: "Vietnamese AI Assistant",
    group: "intelligence",
  },
  {
    id: "reports",
    shortLabel: "Báo cáo",
    label: "Báo cáo Kỹ thuật & Audit",
    enLabel: "Technical Reports",
    group: "governance",
  },
]

export const LABS = [
  {
    id: "lab-enzyme",
    name: "Lab Enzyme Công nghiệp",
    org: "Viện Công nghệ Sinh học VN",
    vessels: 4,
    activeBatches: 2,
  },
  {
    id: "lab-pharma",
    name: "Lab Vi sinh Dược phẩm",
    org: "Viện Công nghệ Sinh học VN",
    vessels: 3,
    activeBatches: 1,
  },
]

export const ROLE_PERSONAS: Record<
  UserRole,
  { name: string; title: string; permissions: string }
> = {
  "Domain Reviewer": {
    name: "TS. Nguyễn Minh Khoa",
    title: "Trưởng nhóm Lên men",
    permissions: "Phê duyệt / Từ chối / Tạo phiên bản v2 AI Proposal · Quản lý Vessel & Mapping Profile",
  },
  Researcher: {
    name: "ThS. Trần Lan Anh",
    title: "Nghiên cứu viên Sinh học",
    permissions: "Tạo Experiment/Batch · Chạy ML/DoE · Khởi tạo & gửi duyệt AI Proposal (không thể tự phê duyệt)",
  },
  "Lab Operator": {
    name: "KS. Lê Quốc Bảo",
    title: "Kỹ thuật viên Vận hành",
    permissions: "Chạy Ingestion Job · Ghi nhận Lab Sample & Batch Event · Chỉ hỏi đáp AI (không tạo AI Proposal)",
  },
  Auditor: {
    name: "Nguyễn Thu Hà",
    title: "Chuyên viên QA / Kiểm toán",
    permissions: "Chỉ đọc toàn Organization · Xác minh chuỗi hash Audit Trail & xuất hồ sơ tuân thủ",
  },
}

export const INITIAL_STRAINS: StrainRecord[] = [
  {
    code: "BS-VN14",
    species: "Bacillus subtilis",
    targetProduct: "α-Amylase (U/mL · g/L)",
    origin: "VTCC-10422 (Phân lập nội địa)",
    storage: "-80°C Glycerol 20% · Rack B2",
    activeMedia: "MF-AMY-v4 (Fed-batch Glucose/Soy)",
    cleanBatches: 19,
    cohortTier: "15+ (Full ML + MAPIE)",
  },
  {
    code: "PP-09",
    species: "Pichia pastoris",
    targetProduct: "Phytase tái tổ hợp (U/mL)",
    origin: "Mut+ Clone #9",
    storage: "-80°C Glycerol 15% · Rack A1",
    activeMedia: "MF-PHY-v2 (BSM + Methanol feed)",
    cleanBatches: 9,
    cohortTier: "5–14 (Exploratory)",
  },
  {
    code: "LA-22",
    species: "Lactobacillus acidophilus",
    targetProduct: "Sinh khối Probiotic (CFU/mL)",
    origin: "Nội bộ R&D · Lô 2026-Q1",
    storage: "-80°C Skim Milk · Rack C4",
    activeMedia: "MF-MRS-v1 (Batch)",
    cleanBatches: 3,
    cohortTier: "<5 (Analytics only)",
  },
]

export const INITIAL_BATCHES: BatchRecord[] = [
  {
    id: "B-2026-041",
    experimentId: "EXP-2026-08",
    strainCode: "BS-VN14",
    targetProduct: "α-Amylase",
    vesselCode: "BR-5L-01",
    vesselClass: "benchtop_bioreactor",
    mode: "fed-batch",
    mediaFormulation: "MF-AMY-v4",
    status: "running",
    eftHours: 26.5,
    titerGL: 14.8,
    od600: 42.6,
    oodStatus: "in_domain",
    t2Score: 4.2,
    speScore: 0.71,
    ingestionSource: "Sartorius BIOSTAT CSV (MP-SART-01)",
  },
  {
    id: "B-2026-044",
    experimentId: "EXP-2026-08",
    strainCode: "BS-VN14",
    targetProduct: "α-Amylase",
    vesselCode: "BR-5L-02",
    vesselClass: "benchtop_bioreactor",
    mode: "fed-batch",
    mediaFormulation: "MF-AMY-v4",
    status: "running",
    eftHours: 22.0,
    titerGL: 8.1,
    od600: 29.4,
    oodStatus: "ood_alert",
    t2Score: 18.4,
    speScore: 4.92,
    ingestionSource: "Eppendorf DASware XLSX (MP-EPP-02)",
  },
  {
    id: "B-2026-042",
    experimentId: "EXP-2026-07",
    strainCode: "BS-VN14",
    targetProduct: "α-Amylase",
    vesselCode: "BR-5L-01",
    vesselClass: "benchtop_bioreactor",
    mode: "fed-batch",
    mediaFormulation: "MF-AMY-v4",
    status: "harvested",
    eftHours: 36.0,
    titerGL: 18.6,
    od600: 54.2,
    oodStatus: "in_domain",
    t2Score: 2.1,
    speScore: 0.44,
    isGoldenRef: true,
    ingestionSource: "Sartorius BIOSTAT CSV (MP-SART-01)",
  },
  {
    id: "B-2026-040",
    experimentId: "EXP-2026-07",
    strainCode: "PP-09",
    targetProduct: "Phytase",
    vesselCode: "BR-10L-01",
    vesselClass: "benchtop_bioreactor",
    mode: "fed-batch",
    mediaFormulation: "MF-PHY-v2",
    status: "harvested",
    eftHours: 48.0,
    titerGL: 11.2,
    od600: 61.0,
    oodStatus: "in_domain",
    t2Score: 3.0,
    speScore: 0.58,
    ingestionSource: "Manual Lab Excel (MP-VN-XLSX)",
  },
  {
    id: "B-2026-038",
    experimentId: "EXP-2026-06",
    strainCode: "BS-VN14",
    targetProduct: "α-Amylase",
    vesselCode: "BR-5L-02",
    vesselClass: "benchtop_bioreactor",
    mode: "fed-batch",
    mediaFormulation: "MF-AMY-v3",
    status: "contaminated",
    eftHours: 19.5,
    titerGL: 3.4,
    od600: 18.2,
    oodStatus: "excluded",
    t2Score: 24.1,
    speScore: 7.3,
    ingestionSource: "Eppendorf DASware XLSX (MP-EPP-02)",
  },
  {
    id: "B-2026-045",
    experimentId: "EXP-2026-09",
    strainCode: "BS-VN14",
    targetProduct: "α-Amylase",
    vesselCode: "SF-500-04",
    vesselClass: "shake_flask",
    mode: "batch",
    mediaFormulation: "MF-AMY-v4",
    status: "planned",
    eftHours: 0,
    titerGL: null,
    od600: null,
    oodStatus: "in_domain",
    ingestionSource: "Chờ chạy — Khởi tạo từ DoE",
  },
]

export const TELEMETRY_SERIES: TelemetryPoint[] = [
  { eft: 0, doPct: 98, ph: 7.02, tempC: 37.0, rpm: 300, feedMlH: 0, goldenDoMin: 92, goldenDoMax: 100, goldenDoMed: 96, goldenPhMin: 6.95, goldenPhMax: 7.08, t2: 1.1, oodDoPct: 97, oodPh: 7.01, oodT2: 1.3 },
  { eft: 4, doPct: 86, ph: 6.98, tempC: 37.0, rpm: 350, feedMlH: 0, goldenDoMin: 80, goldenDoMax: 92, goldenDoMed: 87, goldenPhMin: 6.92, goldenPhMax: 7.05, t2: 1.5, oodDoPct: 84, oodPh: 6.95, oodT2: 2.0 },
  { eft: 8, doPct: 68, ph: 6.94, tempC: 37.1, rpm: 450, feedMlH: 0, goldenDoMin: 62, goldenDoMax: 76, goldenDoMed: 69, goldenPhMin: 6.88, goldenPhMax: 7.02, t2: 2.1, oodDoPct: 60, oodPh: 6.82, oodT2: 3.4 },
  { eft: 12, doPct: 48, ph: 6.91, tempC: 37.0, rpm: 550, feedMlH: 14, goldenDoMin: 42, goldenDoMax: 58, goldenDoMed: 50, goldenPhMin: 6.86, goldenPhMax: 7.0, t2: 2.4, oodDoPct: 36, oodPh: 6.72, oodT2: 6.2 },
  { eft: 16, doPct: 37, ph: 6.92, tempC: 37.0, rpm: 620, feedMlH: 22, goldenDoMin: 34, goldenDoMax: 48, goldenDoMed: 41, goldenPhMin: 6.86, goldenPhMax: 7.0, t2: 2.9, oodDoPct: 21, oodPh: 6.58, oodT2: 11.4 },
  { eft: 20, doPct: 33, ph: 6.90, tempC: 37.1, rpm: 650, feedMlH: 28, goldenDoMin: 31, goldenDoMax: 45, goldenDoMed: 38, goldenPhMin: 6.85, goldenPhMax: 6.99, t2: 3.5, oodDoPct: 14, oodPh: 6.42, oodT2: 15.8 },
  { eft: 22, doPct: 30, ph: 6.89, tempC: 37.2, rpm: 660, feedMlH: 30, goldenDoMin: 30, goldenDoMax: 44, goldenDoMed: 36, goldenPhMin: 6.85, goldenPhMax: 6.99, t2: 3.9, oodDoPct: 11, oodPh: 6.31, oodT2: 18.4 },
  { eft: 24, doPct: 26, ph: 6.88, tempC: 37.1, rpm: 660, feedMlH: 32, goldenDoMin: 29, goldenDoMax: 43, goldenDoMed: 35, goldenPhMin: 6.85, goldenPhMax: 6.98, t2: 4.1, oodDoPct: 10, oodPh: 6.28, oodT2: 19.1 },
  { eft: 26, doPct: 24, ph: 6.87, tempC: 37.1, rpm: 660, feedMlH: 32, goldenDoMin: 28, goldenDoMax: 42, goldenDoMed: 35, goldenPhMin: 6.85, goldenPhMax: 6.98, t2: 4.2, oodDoPct: 9, oodPh: 6.25, oodT2: 19.6 },
  { eft: 30, doPct: 34, ph: 6.91, tempC: 37.0, rpm: 720, feedMlH: 28, goldenDoMin: 29, goldenDoMax: 43, goldenDoMed: 36, goldenPhMin: 6.86, goldenPhMax: 6.99, t2: 3.1, oodDoPct: 12, oodPh: 6.30, oodT2: 17.5 },
  { eft: 36, doPct: 44, ph: 6.94, tempC: 37.0, rpm: 680, feedMlH: 18, goldenDoMin: 36, goldenDoMax: 52, goldenDoMed: 44, goldenPhMin: 6.88, goldenPhMax: 7.01, t2: 2.2, oodDoPct: 18, oodPh: 6.38, oodT2: 16.0 },
]

export const BATCH_EVENTS: BatchEventMarker[] = [
  { eft: 0, type: "inoculation", label: "Cấy giống", detail: "EFT 0.0h — Tỷ lệ cấy 5% v/v từ bình lắc hạt giống #S14" },
  { eft: 12, type: "feed_start", label: "Bắt đầu cấp dịch", detail: "EFT 12.0h — Chuyển pha fed-batch MF-AMY-v4 (14 mL/h)" },
  { eft: 20, type: "sample", label: "Lab Sample #4", detail: "EFT 20.0h — OD600 = 36.1 · Titer = 11.4 g/L · Âm tính tạp nhiễm" },
  { eft: 26, type: "alert", label: "DO tụt đáy hành lang", detail: "EFT 26.0h — DO = 24% air sat (dưới ngưỡng Golden Envelope 28%)" },
]

export const LAB_SAMPLES: LabSamplePoint[] = [
  { eft: 0, batchId: "B-2026-041", od600: 0.45, titerGL: 0.1, rawUnit: "100 U/mL", canonicalUnit: "0.10 g/L", contamination: "negative" },
  { eft: 12, batchId: "B-2026-041", od600: 18.2, titerGL: 4.8, rawUnit: "4,800 U/mL", canonicalUnit: "4.80 g/L", contamination: "negative" },
  { eft: 20, batchId: "B-2026-041", od600: 36.1, titerGL: 11.4, rawUnit: "11,400 U/mL", canonicalUnit: "11.40 g/L", contamination: "negative" },
  { eft: 26, batchId: "B-2026-041", od600: 42.6, titerGL: 14.8, rawUnit: "14,800 U/mL", canonicalUnit: "14.80 g/L", contamination: "negative" },
]

export const KNOWLEDGE_DOCS: KnowledgeDoc[] = [
  { id: "KD-014", code: "SOP-FERM-014", title: "Quy trình kiểm soát DO & cấp dịch Fed-batch Bacillus subtilis", scope: "Lab", version: "v3", status: "active", updatedAt: "2026-11-18", chunksIndexed: 42 },
  { id: "KD-011", code: "SOP-QA-009", title: "Quy chuẩn xử lý sự cố tạp nhiễm & khóa mẻ lên men", scope: "Organization", version: "v2", status: "active", updatedAt: "2026-10-04", chunksIndexed: 28 },
  { id: "KD-007", code: "SOP-FERM-014", title: "Quy trình kiểm soát DO & cấp dịch (bản cũ 2025)", scope: "Lab", version: "v2", status: "superseded", updatedAt: "2025-09-12", chunksIndexed: 0 },
]

export const INITIAL_PROPOSALS: AIProposal[] = [
  {
    id: "PROP-041",
    version: 1,
    type: "parameter_adjustment",
    title: "Tăng khuấy 660 → 720 RPM và giảm feed 32 → 28 mL/h cho Batch B-2026-041",
    summary: "DO tại EFT 24–26h giảm xuống 24% air sat (thấp hơn đáy Golden Batch Envelope 28%). Mô hình LGBM-AMY-09@v2 dự báo khôi phục DO > 32% sẽ nâng hiệu suất cuối mẻ từ 16.4 lên 18.3 ± 0.9 g/L.",
    batchId: "B-2026-041",
    experimentId: "EXP-2026-08",
    status: "pending_review",
    createdBy: "ThS. Trần Lan Anh (via AI Assistant)",
    createdAt: "2026-12-16 14:18",
    evidenceHash: "sha256:9f4c...b81e",
    staleEvidence: false,
    staleReason: "Lab Sample mới tại EFT 26.5h vừa được nhập sau khi đóng băng Evidence Snapshot.",
    modelRef: "ML:LGBM-AMY-09@v2 (N=19 · In-Domain)",
    recommendedAction: "Tăng agitation từ 660 lên 720 RPM (giới hạn Vessel BR-5L-01: 900 RPM) và giảm tốc độ cấp dịch MF-AMY-v4 từ 32 xuống 28 mL/h trong 4 giờ tới.",
    expectedDelta: "+1.9 g/L Titer cuối mẻ (khoảng tin cậy MAPIE 90%: [17.4, 19.2] g/L)",
    citations: [
      { id: "TEL:B-2026-041@24h-26h", kind: "telemetry", label: "Telemetry B-2026-041 (EFT 24–26h)", snippet: "DO giảm từ 26.1% xuống 24.0% air sat; pH ổn định 6.87; RPM giữ 660.", verified: true },
      { id: "SOP:FERM-014@v3#p4", kind: "sop", label: "SOP-FERM-014 v3 (Mục 4.2)", snippet: "Khi DO < 28% trong pha sản sinh enzyme, ưu tiên tăng RPM tối đa +100 và tiết chế feed 10–15% để tránh tạo acid hữu cơ.", verified: true },
      { id: "ML:LGBM-AMY-09@v2", kind: "model", label: "Model Version LGBM-AMY-09@v2", snippet: "Model Cohort: Lab Enzyme / BS-VN14 / α-Amylase / fed-batch / benchtop_bioreactor (N=19, LOBO R²=0.86, MAPIE 90%).", verified: true },
    ],
  },
  {
    id: "PROP-044",
    version: 1,
    type: "deviation_diagnosis",
    title: "Chẩn đoán bất thường OOD (T² = 18.4 > T²₀.₉₉) trên Batch B-2026-044",
    summary: "Dự báo điểm bị khóa tự động do vượt ngưỡng OOD (ADR-0006). Đóng góp SPE/T² tập trung ở sụt giảm pH (6.31) và DO (11%) đồng thời — trùng khớp mẫu tạp nhiễm lịch sử B-2026-038.",
    batchId: "B-2026-044",
    experimentId: "EXP-2026-08",
    status: "pending_review",
    createdBy: "Hệ thống worker-ml (Auto-pivot OOD)",
    createdAt: "2026-12-16 14:42",
    evidenceHash: "sha256:4a10...c309",
    staleEvidence: false,
    modelRef: "MPCA:BS-VN14-ENV@v4 (OOD Gate Triggered)",
    recommendedAction: "Lấy mẫu soi kính hiển vi khẩn cấp kiểm tra tạp nhiễm theo SOP-QA-009 v2 và kiểm tra đầu dò pH Vessel BR-5L-02 trước khi quyết định dừng mẻ.",
    citations: [
      { id: "TEL:B-2026-044@16h-22h", kind: "telemetry", label: "Telemetry B-2026-044 (EFT 16–22h)", snippet: "pH tụt nhanh 6.58 → 6.31 bất chấp bơm base; DO giảm sâu còn 11% air sat.", verified: true },
      { id: "BATCH:B-2026-038", kind: "batch", label: "Batch đối chứng B-2026-038 (contaminated)", snippet: "Mẫu tạp nhiễm đã xác nhận có độ tương đồng DTW = 0.91 trên quỹ đạo pH–DO.", verified: true },
      { id: "SOP:QA-009@v2#s3", kind: "sop", label: "SOP-QA-009 v2 (Mục 3)", snippet: "Bắt buộc lấy mẫu vô trùng soi kính trong vòng 60 phút khi pH lệch > 0.4 đơn vị so với Golden Batch Envelope.", verified: true },
    ],
  },
  {
    id: "PROP-045",
    version: 1,
    type: "doe_plan",
    title: "Thiết kế thực nghiệm RSM Box-Behnken (15 mẻ) tối ưu pH × Temp × Feed",
    summary: "Khung ma trận thực nghiệm cổ điển (pydoe + statsmodels) cho Experiment EXP-2026-09 nhằm tìm điểm tối ưu α-Amylase trên bình lắc SF-500 trước khi đưa lên bioreactor 5L.",
    experimentId: "EXP-2026-09",
    status: "draft",
    createdBy: "ThS. Trần Lan Anh",
    createdAt: "2026-12-16 11:05",
    evidenceHash: "sha256:7c22...19fa",
    staleEvidence: false,
    modelRef: "DOE:RSM-BB-2026-09",
    recommendedAction: "Phê duyệt để tự động khởi tạo 15 Batch trạng thái planned (3 điểm tâm lặp) gắn Media Formulation MF-AMY-v4.",
    citations: [
      { id: "BATCH:EXP-2026-07", kind: "batch", label: "Tập 6 Batch Experiment EXP-2026-07", snippet: "Biên độ pH 6.7–7.2 và nhiệt độ 35–39°C cho thấy tương tác bậc hai có ý nghĩa (p = 0.018).", verified: true },
    ],
  },
  {
    id: "PROP-039",
    version: 1,
    type: "technical_report",
    title: "Báo cáo Kỹ thuật tổng kết Experiment EXP-2026-07 (α-Amylase)",
    summary: "Tổng hợp hiệu suất 6 Batch, biểu đồ Golden Batch Envelope, kiểm định sai lệch và khuyến nghị khóa chuẩn Media Formulation MF-AMY-v4.",
    experimentId: "EXP-2026-07",
    status: "approved",
    createdBy: "ThS. Trần Lan Anh",
    createdAt: "2026-12-14 16:30",
    evidenceHash: "sha256:1d8e...88a1",
    staleEvidence: false,
    recommendedAction: "Xuất bản PDF/DOCX chính thức (đã gỡ watermark DRAFT) và đưa vào kho Knowledge Document trạng thái active.",
    citations: [
      { id: "BATCH:B-2026-042", kind: "batch", label: "Golden Batch B-2026-042", snippet: "Titer đạt 18.6 g/L tại EFT 36h, đạt tiêu chuẩn chuẩn vàng của Lab.", verified: true },
    ],
    decisionBy: "TS. Nguyễn Minh Khoa",
    decisionAt: "2026-12-15 09:12",
    decisionRationale: "Đã đối chiếu số liệu HPLC và log hiệu chuẩn đầu dò. Đạt chuẩn xuất bản nội bộ.",
  },
]

export const INITIAL_AUDIT_EVENTS: AuditEvent[] = [
  {
    id: "AUD-904",
    timestamp: "2026-12-16 14:42:08",
    actor: "worker-ml",
    role: "Researcher",
    action: "PROPOSAL_CREATED (OOD_PIVOT)",
    target: "PROP-044 (v1)",
    hashPrefix: "e8c4a19b",
    prevHashPrefix: "7f21d04a",
    detail: "T²=18.4 > T²₀.₉₉ trên Batch B-2026-044; khóa point forecast, khởi tạo deviation_diagnosis.",
  },
  {
    id: "AUD-903",
    timestamp: "2026-12-16 14:18:51",
    actor: "ThS. Trần Lan Anh",
    role: "Researcher",
    action: "PROPOSAL_SUBMITTED",
    target: "PROP-041 (v1)",
    hashPrefix: "7f21d04a",
    prevHashPrefix: "3b90c51f",
    detail: "Đóng băng Evidence Snapshot sha256:9f4c...b81e (3 citations verified) → pending_review.",
  },
  {
    id: "AUD-902",
    timestamp: "2026-12-15 09:12:19",
    actor: "TS. Nguyễn Minh Khoa",
    role: "Domain Reviewer",
    action: "PROPOSAL_APPROVED",
    target: "PROP-039 (v1)",
    hashPrefix: "3b90c51f",
    prevHashPrefix: "0a77f8e2",
    detail: "Ký duyệt điện tử Báo cáo EXP-2026-07 · Gỡ watermark DRAFT · Phát hành Knowledge Document.",
  },
]

export const INITIAL_ASSISTANT_TURNS: AssistantTurn[] = [
  {
    id: "t-1",
    role: "user",
    timestamp: "14:16",
    text: "So sánh Batch B-2026-041 với Golden Batch Envelope tại EFT 24–26h. Tại sao DO đang giảm và theo SOP nội bộ cần xử lý thế nào?",
    pinnedContext: ["Batch: B-2026-041", "SOP-FERM-014@v3"],
  },
  {
    id: "t-2",
    role: "assistant",
    timestamp: "14:17",
    text: "Tại khung **EFT 24–26h**, `DO` của **Batch B-2026-041** đã giảm xuống **24.0% air sat**, thấp hơn đáy hành lang **Golden Batch Envelope** (28.0% air sat) trong khi `pH` (6.87) và nhiệt độ (37.1°C) vẫn ổn định trong biên chuẩn. Mô hình **LGBM-AMY-09@v2** (`N=19`, `in_domain=true`) chỉ ra nguyên nhân chính là tốc độ cấp dịch `32 mL/h` vượt khả năng truyền oxy ở mức `660 RPM`.\n\nTheo **SOP-FERM-014 v3 (Mục 4.2)**, hướng xử lý chuẩn là tăng khuấy lên **720 RPM** và giảm feed xuống **28 mL/h**. Tôi đã khởi tạo bản **AI Proposal `PROP-041`** (trạng thái `pending_review`, chưa có hiệu lực vận hành cho đến khi `Domain Reviewer` phê duyệt).",
    toolsUsed: [
      { name: "get_batch_telemetry(B-2026-041, eft=20..26)", status: "done", summary: "312 điểm dữ liệu · QUDT canonical" },
      { name: "compare_golden_envelope(cohort=BS-VN14)", status: "done", summary: "DO -4.0% dưới đáy · T²=4.2 (In-Domain)" },
      { name: "search_knowledge_docs(active_only=true)", status: "done", summary: "Khớp SOP-FERM-014@v3#p4 (score 0.94)" },
    ],
    citations: INITIAL_PROPOSALS[0].citations,
    linkedProposalId: "PROP-041",
  },
]

export function useBiofermPrototypeState() {
  const [role, setRole] = useState<UserRole>("Domain Reviewer")
  const [labId, setLabId] = useState<string>(LABS[0].id)
  const [activeModule, setActiveModule] = useState<ModuleId>("monitoring")
  const [selectedBatchId, setSelectedBatchId] = useState<string>("B-2026-041")
  const [compareOodBatch, setCompareOodBatch] = useState<boolean>(true)
  const [alignmentMode, setAlignmentMode] = useState<"EFT" | "DTW">("EFT")
  const [proposals, setProposals] = useState<AIProposal[]>(INITIAL_PROPOSALS)
  const [batches, setBatches] = useState<BatchRecord[]>(INITIAL_BATCHES)
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(INITIAL_AUDIT_EVENTS)
  const [turns, setTurns] = useState<AssistantTurn[]>(INITIAL_ASSISTANT_TURNS)
  const [selectedProposalId, setSelectedProposalId] = useState<string>("PROP-041")
  const [lastActionBanner, setLastActionBanner] = useState<string | null>(null)
  const [doeMaterialized, setDoeMaterialized] = useState<boolean>(false)

  const activeLab = LABS.find((l) => l.id === labId) ?? LABS[0]
  const persona = ROLE_PERSONAS[role]
  const pendingProposals = proposals.filter((p) => p.status === "pending_review")

  const appendAudit = useCallback(
    (action: string, target: string, detail: string) => {
      setAuditEvents((prev) => {
        const prevHash = prev[0]?.hashPrefix ?? "00000000"
        const nextHash = Math.abs(
          (action.length * 7919 + target.length * 104729 + prev.length * 31337 + Date.now()) %
            0xffffffff
        )
          .toString(16)
          .padStart(8, "0")
          .slice(0, 8)
        return [
          {
            id: `AUD-${905 + prev.length}`,
            timestamp: new Date().toLocaleTimeString("vi-VN", { hour12: false }),
            actor: ROLE_PERSONAS[role].name,
            role,
            action,
            target,
            hashPrefix: nextHash,
            prevHashPrefix: prevHash,
            detail,
          },
          ...prev,
        ]
      })
    },
    [role]
  )

  const approveProposal = useCallback(
    (id: string, rationale: string) => {
      if (role !== "Domain Reviewer") return
      setProposals((prev) =>
        prev.map((p) =>
          p.id === id && !p.staleEvidence
            ? {
                ...p,
                status: "approved",
                decisionBy: ROLE_PERSONAS[role].name,
                decisionAt: new Date().toLocaleTimeString("vi-VN", { hour12: false }),
                decisionRationale: rationale || "Đã xác minh Evidence Snapshot và ký duyệt điện tử.",
              }
            : p
        )
      )
      appendAudit(
        "PROPOSAL_APPROVED",
        id,
        `Ký duyệt điện tử bởi ${ROLE_PERSONAS[role].name}. Lý do: ${rationale || "Đạt chuẩn SOP & Evidence Snapshot"}`
      )
      setLastActionBanner(`Đã phê duyệt ${id} và ghi nhận vào chuỗi hash Audit Trail.`)
    },
    [role, appendAudit]
  )

  const rejectProposal = useCallback(
    (id: string, rationale: string) => {
      if (role !== "Domain Reviewer") return
      setProposals((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                status: "rejected",
                decisionBy: ROLE_PERSONAS[role].name,
                decisionAt: new Date().toLocaleTimeString("vi-VN", { hour12: false }),
                decisionRationale: rationale || "Cần lấy thêm Lab Sample xác nhận trước khi điều chỉnh.",
              }
            : p
        )
      )
      appendAudit(
        "PROPOSAL_REJECTED",
        id,
        `Từ chối bởi ${ROLE_PERSONAS[role].name}. Lý do: ${rationale || "Chưa đủ cơ sở vận hành"}`
      )
      setLastActionBanner(`Đã từ chối ${id} — bản gốc được bảo toàn bất biến trong Audit Trail.`)
    },
    [role, appendAudit]
  )

  const reviseProposalAsV2 = useCallback(
    (id: string, revisedAction: string) => {
      if (role !== "Domain Reviewer") return
      const target = proposals.find((p) => p.id === id)
      if (!target) return
      const v2Id = `${id.replace(/-v\d+$/, "")}-v${target.version + 1}`
      const v2: AIProposal = {
        ...target,
        id: v2Id,
        version: target.version + 1,
        supersedesId: target.id,
        status: "pending_review",
        staleEvidence: false,
        createdBy: `${ROLE_PERSONAS[role].name} (Hiệu chỉnh từ ${target.id})`,
        createdAt: new Date().toLocaleTimeString("vi-VN", { hour12: false }),
        recommendedAction: revisedAction || `${target.recommendedAction} [Đã hiệu chỉnh: giới hạn RPM tối đa 700]`,
        evidenceHash: `sha256:v${target.version + 1}d3...f402`,
      }
      setProposals((prev) => [
        v2,
        ...prev.map((p) =>
          p.id === id
            ? {
                ...p,
                status: "superseded" as const,
                decisionBy: ROLE_PERSONAS[role].name,
                decisionAt: new Date().toLocaleTimeString("vi-VN", { hour12: false }),
                decisionRationale: `Bản gốc bất biến bị thay thế bởi ${v2Id} (ADR-0002).`,
              }
            : p
        ),
      ])
      setSelectedProposalId(v2Id)
      appendAudit(
        "PROPOSAL_SUPERSEDED_TO_V2",
        `${id} → ${v2Id}`,
        `Đóng băng ${id} ở trạng thái superseded; khởi tạo phiên bản mới ${v2Id} chờ ký duyệt.`
      )
      setLastActionBanner(`ADR-0002: ${id} → superseded, đã tạo bản hiệu chỉnh ${v2Id} (không sửa đè bản gốc).`)
    },
    [proposals, role, appendAudit]
  )

  const submitDraftProposal = useCallback(
    (id: string) => {
      if (role !== "Researcher" && role !== "Domain Reviewer") return
      setProposals((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: "pending_review" } : p))
      )
      appendAudit("PROPOSAL_SUBMITTED", id, `Đóng băng Evidence Snapshot và gửi vào hàng đợi Domain Reviewer.`)
      setLastActionBanner(`Đã gửi ${id} sang trạng thái pending_review (bản chụp bất biến).`)
    },
    [role, appendAudit]
  )

  const toggleStaleEvidence = useCallback((id: string) => {
    setProposals((prev) =>
      prev.map((p) => (p.id === id ? { ...p, staleEvidence: !p.staleEvidence } : p))
    )
    setLastActionBanner(`Đã bật/tắt trạng thái dữ liệu mới làm cũ Evidence Snapshot của ${id}.`)
  }, [])

  const materializeDoeBatches = useCallback(() => {
    if (doeMaterialized) return
    setDoeMaterialized(true)
    setBatches((prev) => [
      {
        id: "B-2026-046",
        experimentId: "EXP-2026-09",
        strainCode: "BS-VN14",
        targetProduct: "α-Amylase",
        vesselCode: "SF-500-05",
        vesselClass: "shake_flask",
        mode: "batch",
        mediaFormulation: "MF-AMY-v4",
        status: "planned",
        eftHours: 0,
        titerGL: null,
        od600: null,
        oodStatus: "in_domain",
        ingestionSource: "Khởi tạo từ DoE PROP-045 (Điểm #1: pH 6.8, 36°C)",
      },
      {
        id: "B-2026-047",
        experimentId: "EXP-2026-09",
        strainCode: "BS-VN14",
        targetProduct: "α-Amylase",
        vesselCode: "SF-500-06",
        vesselClass: "shake_flask",
        mode: "batch",
        mediaFormulation: "MF-AMY-v4",
        status: "planned",
        eftHours: 0,
        titerGL: null,
        od600: null,
        oodStatus: "in_domain",
        ingestionSource: "Khởi tạo từ DoE PROP-045 (Điểm tâm: pH 7.0, 37°C)",
      },
      ...prev,
    ])
    appendAudit("DOE_BATCHES_MATERIALIZED", "EXP-2026-09", "Khởi tạo các Batch trạng thái planned từ ma trận RSM.")
    setLastActionBanner("Đã khởi tạo 2 Batch planned mẫu (B-2026-046, B-2026-047) trong Experiment EXP-2026-09.")
  }, [doeMaterialized, appendAudit])

  const sendAssistantMessage = useCallback(
    (prompt: string) => {
      const trimmed = prompt.trim()
      if (!trimmed) return
      const now = new Date().toLocaleTimeString("vi-VN", { hour12: false, hour: "2-digit", minute: "2-digit" })
      const userTurn: AssistantTurn = {
        id: `u-${Date.now()}`,
        role: "user",
        timestamp: now,
        text: trimmed,
        pinnedContext: [`Batch: ${selectedBatchId}`, "Active SOPs Only"],
      }

      const lower = trimmed.toLowerCase()
      let reply: AssistantTurn

      if (lower.includes("kháng sinh") || lower.includes("không có") || lower.includes("mới") || lower.includes("penicillin")) {
        reply = {
          id: `a-${Date.now() + 1}`,
          role: "assistant",
          timestamp: now,
          text: "**Từ chối đưa ra khuyến nghị vận hành (Missing-Data Refusal — ADR-0005):** Trong phạm vi `Lab Enzyme Công nghiệp` hiện không có `Knowledge Document` trạng thái `active` hay dữ liệu `Batch` lịch sử nào về thông số bạn yêu cầu. Hệ thống không tự suy diễn liều lượng hay thông số ngoài nguồn dữ liệu đã xác minh.\n\nVui lòng tải lên SOP chính thức vào mục *Báo cáo & Tài liệu* hoặc gắn thêm `Batch` tham chiếu.",
          toolsUsed: [
            { name: "search_knowledge_docs(active_only=true)", status: "done", summary: "0 tài liệu khớp ngưỡng tin cậy" },
          ],
          refusalMode: "missing_data",
        }
      } else if (lower.includes("044") || lower.includes("ood") || lower.includes("bất thường")) {
        reply = {
          id: `a-${Date.now() + 1}`,
          role: "assistant",
          timestamp: now,
          text: "**Batch B-2026-044** đang kích hoạt cảnh báo **Out-of-Domain (OOD)** với `T² = 18.4 > T²₀.₉₉ (12.6)` và `SPE = 4.92`. Theo **ADR-0006**, dự báo điểm hiệu suất cuối mẻ đã bị **khóa tự động** để tránh suy diễn sai lệch.\n\nChuyển hướng sang chẩn đoán sai lệch (`PROP-044`): quỹ đạo pH–DO có độ tương đồng DTW `0.91` với mẻ tạp nhiễm `B-2026-038`. Khuyến nghị lấy mẫu soi kính theo **SOP-QA-009 v2**.",
          toolsUsed: [
            { name: "get_ood_diagnostics(B-2026-044)", status: "done", summary: "T²=18.4 (OOD) · Forecast suppressed" },
            { name: "match_historical_deviations(dtw=true)", status: "done", summary: "Top match: B-2026-038 (0.91)" },
          ],
          citations: INITIAL_PROPOSALS[1].citations,
          linkedProposalId: "PROP-044",
        }
      } else {
        reply = {
          id: `a-${Date.now() + 1}`,
          role: "assistant",
          timestamp: now,
          text: `Đã kiểm tra dữ liệu thực tế cho **${selectedBatchId}** qua các công cụ truy vấn cố định (không sinh SQL tự do). Tại thời điểm hiện tại, các chỉ số đã chuẩn hóa theo đơn vị QUDT và đối chiếu với **Golden Batch Envelope** của \`Model Cohort\` nội bộ.${
            role === "Lab Operator" || role === "Auditor"
              ? "\n\n*Lưu ý RBAC:* Vai trò hiện tại (**" + role + "**) ở chế độ hỏi đáp chỉ đọc — quyền khởi tạo `AI Proposal` chỉ mở cho `Researcher` và `Domain Reviewer`."
              : "\n\nBạn có thể xem chi tiết `Evidence Snapshot` bên dưới hoặc mở **AI Proposal `PROP-041`** để trình `Domain Reviewer` phê duyệt."
          }`,
          toolsUsed: [
            { name: `get_batch_summary(${selectedBatchId})`, status: "done", summary: "Đã đọc Telemetry & Lab Samples" },
            { name: "verify_evidence_snapshot()", status: "done", summary: "3/3 nguồn xác thực cơ học" },
          ],
          citations: INITIAL_PROPOSALS[0].citations.slice(0, 2),
          linkedProposalId: role === "Lab Operator" || role === "Auditor" ? undefined : "PROP-041",
        }
      }

      setTurns((prev) => [...prev, userTurn, reply])
    },
    [selectedBatchId, role]
  )

  const resetPrototype = useCallback(() => {
    setProposals(INITIAL_PROPOSALS)
    setBatches(INITIAL_BATCHES)
    setAuditEvents(INITIAL_AUDIT_EVENTS)
    setTurns(INITIAL_ASSISTANT_TURNS)
    setSelectedProposalId("PROP-041")
    setDoeMaterialized(false)
    setLastActionBanner("Đã đặt lại toàn bộ dữ liệu mô phỏng về trạng thái ban đầu.")
  }, [])

  return {
    role,
    setRole,
    persona,
    labId,
    setLabId,
    activeLab,
    activeModule,
    setActiveModule,
    selectedBatchId,
    setSelectedBatchId,
    compareOodBatch,
    setCompareOodBatch,
    alignmentMode,
    setAlignmentMode,
    proposals,
    pendingProposals,
    selectedProposalId,
    setSelectedProposalId,
    batches,
    auditEvents,
    turns,
    lastActionBanner,
    setLastActionBanner,
    doeMaterialized,
    approveProposal,
    rejectProposal,
    reviseProposalAsV2,
    submitDraftProposal,
    toggleStaleEvidence,
    materializeDoeBatches,
    sendAssistantMessage,
    resetPrototype,
  }
}

export type PrototypeState = ReturnType<typeof useBiofermPrototypeState>
