"use client"

import { useState } from "react"
import {
  AlertTriangleIcon,
  BeakerIcon,
  BookOpenIcon,
  CheckCircle2Icon,
  ClipboardCheckIcon,
  FileCheck2Icon,
  FlaskConicalIcon,
  GitBranchIcon,
  HistoryIcon,
  LockIcon,
  RefreshCwIcon,
  SendIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UploadIcon,
  WrenchIcon,
  XCircleIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  BATCH_EVENTS,
  INITIAL_STRAINS,
  KNOWLEDGE_DOCS,
  type AIProposal,
  type ModuleId,
  type PrototypeState,
  type TelemetryPoint,
} from "./bioferm-prototype-data"
import { FermentationChart } from "./fermentation-chart"

export function statusBadge(status: AIProposal["status"]) {
  switch (status) {
    case "pending_review":
      return (
        <Badge className="border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300" variant="outline">
          Chờ Domain Reviewer duyệt
        </Badge>
      )
    case "approved":
      return (
        <Badge className="border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" variant="outline">
          Đã phê duyệt
        </Badge>
      )
    case "rejected":
      return <Badge variant="destructive">Đã từ chối</Badge>
    case "superseded":
      return (
        <Badge variant="secondary" className="line-through opacity-80">
          Superseded (bản cũ)
        </Badge>
      )
    case "draft":
      return <Badge variant="outline">Draft (Chưa gửi duyệt)</Badge>
  }
}

export function ProposalDecisionControls({
  proposal,
  state,
  compact = false,
}: {
  proposal: AIProposal
  state: PrototypeState
  compact?: boolean
}) {
  const [attested, setAttested] = useState(false)
  const [rationale, setRationale] = useState("")
  const [showRevise, setShowRevise] = useState(false)
  const [reviseText, setReviseText] = useState(proposal.recommendedAction)

  const canReview = state.role === "Domain Reviewer"
  const canSubmit = state.role === "Researcher" || state.role === "Domain Reviewer"

  return (
    <div className="flex flex-col gap-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary" className="font-mono">
            {proposal.id} · v{proposal.version}
          </Badge>
          <Badge variant="outline" className="font-mono">
            {proposal.type}
          </Badge>
          {statusBadge(proposal.status)}
        </div>
        {proposal.status === "pending_review" && (
          <Button
            size="xs"
            variant="ghost"
            onClick={() => state.toggleStaleEvidence(proposal.id)}
            className="text-muted-foreground"
          >
            <RefreshCwIcon className="size-3" />
            {proposal.staleEvidence ? "Làm mới Evidence" : "Mô phỏng dữ liệu cũ (Stale)"}
          </Button>
        )}
      </div>

      <div className="rounded-md border bg-muted/40 p-2.5">
        <div className="font-medium text-foreground">{proposal.title}</div>
        <p className="mt-1 text-muted-foreground leading-relaxed">{proposal.summary}</p>
        <div className="mt-2 rounded border border-primary/25 bg-primary/5 p-2 text-foreground">
          <span className="font-semibold text-primary">Hành động đề xuất: </span>
          {proposal.recommendedAction}
          {proposal.expectedDelta && (
            <div className="mt-1 font-mono text-[11px] text-muted-foreground">
              Kỳ vọng: {proposal.expectedDelta}
            </div>
          )}
        </div>
      </div>

      {/* Mechanical Evidence Snapshot citations */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <ShieldCheckIcon className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            Evidence Snapshot ({proposal.evidenceHash}) — Bất biến khi chờ duyệt
          </span>
          <span className="font-mono text-emerald-600 dark:text-emerald-400">
            {proposal.citations.length}/{proposal.citations.length} Verified
          </span>
        </div>
        <div className={compact ? "flex flex-wrap gap-1.5" : "grid gap-1.5"}>
          {proposal.citations.map((c) => (
            <div
              key={c.id}
              className="rounded border bg-card px-2 py-1.5 text-[11px]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-medium text-primary">[{c.id}]</span>
                <span className="text-muted-foreground">{c.label}</span>
              </div>
              {!compact && <p className="mt-0.5 text-muted-foreground">{c.snippet}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Stale evidence lock */}
      {proposal.staleEvidence && (
        <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-2.5 text-destructive">
          <ShieldAlertIcon className="mt-0.5 size-4 shrink-0" />
          <div>
            <div className="font-semibold">Khóa phê duyệt — Evidence Snapshot đã cũ (Stale Gate)</div>
            <p className="mt-0.5 opacity-90">{proposal.staleReason}</p>
          </div>
        </div>
      )}

      {/* Decision controls */}
      {proposal.status === "pending_review" && (
        <div className="flex flex-col gap-2 rounded-md border bg-card p-2.5">
          {!canReview ? (
            <div className="flex items-center gap-2 text-muted-foreground">
              <LockIcon className="size-3.5 shrink-0" />
              <span>
                Vai trò hiện tại (<strong>{state.role}</strong>) không có quyền ký duyệt. Chuyển sang{" "}
                <strong>Domain Reviewer</strong> ở thanh vai trò để thử ký duyệt điện tử.
              </span>
            </div>
          ) : (
            <>
              <label className="flex cursor-pointer items-start gap-2 text-foreground">
                <input
                  type="checkbox"
                  checked={attested}
                  onChange={(e) => setAttested(e.target.checked)}
                  className="mt-0.5 accent-primary"
                />
                <span>
                  Tôi xác nhận đã đối chiếu dữ liệu gốc, `Evidence Snapshot` và SOP hiện hành (ký điện tử theo ALCOA+ / ADR-0002).
                </span>
              </label>

              <Input
                value={rationale}
                onChange={(e) => setRationale(e.target.value)}
                placeholder="Ghi chú thẩm định của Domain Reviewer (ghi vào Audit Trail)..."
                className="h-8 text-xs"
              />

              {showRevise && (
                <div className="flex flex-col gap-1.5 rounded border border-amber-500/30 bg-amber-500/5 p-2">
                  <div className="font-medium text-amber-700 dark:text-amber-300">
                    Hiệu chỉnh thành phiên bản v{proposal.version + 1} (giữ nguyên v{proposal.version} trạng thái superseded):
                  </div>
                  <Input
                    value={reviseText}
                    onChange={(e) => setReviseText(e.target.value)}
                    className="h-8 text-xs"
                  />
                  <div className="flex justify-end gap-1.5">
                    <Button size="xs" variant="ghost" onClick={() => setShowRevise(false)}>
                      Hủy
                    </Button>
                    <Button
                      size="xs"
                      onClick={() => {
                        state.reviseProposalAsV2(proposal.id, reviseText)
                        setShowRevise(false)
                      }}
                    >
                      <GitBranchIcon className="size-3" />
                      Tạo v{proposal.version + 1} (Superseded v{proposal.version})
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  disabled={!attested || proposal.staleEvidence}
                  onClick={() => {
                    state.approveProposal(proposal.id, rationale)
                    setAttested(false)
                    setRationale("")
                  }}
                >
                  <CheckCircle2Icon className="size-3.5" />
                  Ký duyệt (Approve)
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowRevise((v) => !v)}
                >
                  <GitBranchIcon className="size-3.5" />
                  Sửa thành v{proposal.version + 1}
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    state.rejectProposal(proposal.id, rationale)
                    setRationale("")
                  }}
                >
                  <XCircleIcon className="size-3.5" />
                  Từ chối
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {proposal.status === "draft" && (
        <div className="flex items-center justify-between rounded-md border bg-card p-2.5">
          <span className="text-muted-foreground">
            Bản nháp chưa đóng băng — cần gửi sang `Domain Reviewer` trước khi áp dụng.
          </span>
          <Button
            size="sm"
            disabled={!canSubmit}
            onClick={() => state.submitDraftProposal(proposal.id)}
          >
            Gửi duyệt (Submit)
          </Button>
        </div>
      )}

      {(proposal.status === "approved" || proposal.status === "rejected" || proposal.status === "superseded") && (
        <div className="rounded-md border bg-muted/30 p-2.5 text-muted-foreground">
          <div>
            <strong>{proposal.decisionBy}</strong> · {proposal.decisionAt}
          </div>
          <div className="mt-0.5">{proposal.decisionRationale}</div>
        </div>
      )}
    </div>
  )
}

export function AssistantThreadView({
  state,
  compact = false,
  onSelectProposal,
  onNavigate,
}: {
  state: PrototypeState
  compact?: boolean
  onSelectProposal?: (id: string) => void
  onNavigate?: (m: ModuleId) => void
}) {
  const [input, setInput] = useState("")

  const quickPrompts = [
    "Giải thích cảnh báo OOD trên Batch B-2026-044",
    "Đề xuất bổ sung kháng sinh mới (thử từ chối thiếu dữ liệu)",
    `Tóm tắt hiệu suất ${state.selectedBatchId} theo SOP`,
  ]

  function submit(text: string) {
    state.sendAssistantMessage(text)
    setInput("")
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Pinned context bar */}
      <div className="flex flex-wrap items-center gap-1.5 border-b bg-muted/30 px-3 py-2 text-[11px]">
        <span className="font-medium text-muted-foreground">Ngữ cảnh ghim:</span>
        <Badge variant="secondary" className="font-mono text-[10px]">
          Lab: {state.activeLab.name}
        </Badge>
        <Badge variant="outline" className="font-mono text-[10px]">
          Batch: {state.selectedBatchId}
        </Badge>
        <Badge variant="outline" className="border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-[10px]">
          Closed RAG · Active SOPs Only
        </Badge>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {state.turns.map((turn) => (
          <div
            key={turn.id}
            className={`flex flex-col gap-1.5 ${
              turn.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`max-w-[92%] rounded-lg px-3 py-2 text-xs leading-relaxed ${
                turn.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : turn.refusalMode === "missing_data"
                  ? "border border-amber-500/40 bg-amber-500/10 text-foreground"
                  : "border bg-card text-card-foreground"
              }`}
            >
              {turn.toolsUsed && (
                <div className="mb-2 flex flex-col gap-1 border-b pb-1.5">
                  {turn.toolsUsed.map((tool) => (
                    <div
                      key={tool.name}
                      className="flex items-center justify-between gap-2 font-mono text-[10px] text-muted-foreground"
                    >
                      <span className="inline-flex items-center gap-1 text-foreground/80">
                        <WrenchIcon className="size-3 text-primary" />
                        {tool.name}
                      </span>
                      <span className="truncate">{tool.summary}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="whitespace-pre-line">{turn.text}</div>

              {turn.citations && turn.citations.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1 border-t pt-1.5">
                  {turn.citations.map((c) => (
                    <span
                      key={c.id}
                      title={c.snippet}
                      className="inline-flex items-center gap-1 rounded bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] text-primary"
                    >
                      <ShieldCheckIcon className="size-2.5" />
                      {c.id}
                    </span>
                  ))}
                </div>
              )}

              {turn.linkedProposalId && (
                <div className="mt-2 flex items-center justify-between gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-1.5 text-[11px]">
                  <span className="font-medium">
                    Đề xuất AI gắn kèm: <span className="font-mono">{turn.linkedProposalId}</span>
                  </span>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => {
                      state.setSelectedProposalId(turn.linkedProposalId!)
                      onSelectProposal?.(turn.linkedProposalId!)
                    }}
                  >
                    Mở thẩm định
                  </Button>
                </div>
              )}
            </div>
            <span className="px-1 font-mono text-[10px] text-muted-foreground">
              {turn.role === "user" ? state.persona.name : "BioFermentation AI · Bedrock/vLLM"} · {turn.timestamp}
            </span>
          </div>
        ))}
      </div>

      {/* Quick prompts & composer */}
      <div className="border-t bg-background p-2.5">
        {!compact && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {quickPrompts.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => submit(q)}
                className="rounded-full border bg-muted/50 px-2.5 py-1 text-[11px] text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
              >
                {q}
              </button>
            ))}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            submit(input)
          }}
          className="flex items-center gap-1.5"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Hỏi dữ liệu Batch, SOP nội bộ hoặc phân tích sai lệch (Tiếng Việt)..."
            className="h-8 text-xs"
          />
          <Button size="sm" type="submit">
            <SendIcon className="size-3.5" />
          </Button>
        </form>
        {onNavigate && compact && (
          <div className="mt-1.5 flex items-center justify-between text-[10px] text-muted-foreground">
            <span>Thông tin chat tách biệt khỏi AI Proposal</span>
            <button
              type="button"
              onClick={() => onNavigate("assistant")}
              className="text-primary hover:underline"
            >
              Mở toàn màn hình →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export function ModuleContentView({
  moduleId,
  state,
  compactCharts = false,
  onOpenProposalReview,
  onAskAiFromChart,
}: {
  moduleId: ModuleId
  state: PrototypeState
  compactCharts?: boolean
  onOpenProposalReview: (proposalId: string) => void
  onAskAiFromChart: (point: TelemetryPoint) => void
}) {
  if (moduleId === "overview") {
    const running = state.batches.filter((b) => b.status === "running")
    const ood = state.batches.filter((b) => b.oodStatus === "ood_alert")

    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Card size="sm">
            <CardHeader>
              <CardDescription>Batch đang chạy</CardDescription>
              <CardTitle className="font-mono text-2xl">{running.length} / 4 Vessels</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              BR-5L-01 (EFT 26.5h) · BR-5L-02 (OOD)
            </CardContent>
          </Card>
          <Card size="sm">
            <CardHeader>
              <CardDescription>AI Proposal chờ duyệt</CardDescription>
              <CardTitle className="font-mono text-2xl text-amber-600 dark:text-amber-400">
                {state.pendingProposals.length}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Bắt buộc Domain Reviewer ký duyệt
            </CardContent>
          </Card>
          <Card size="sm">
            <CardHeader>
              <CardDescription>Cảnh báo OOD (MPCA)</CardDescription>
              <CardTitle className="font-mono text-2xl text-destructive">{ood.length}</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              B-2026-044: T² = 18.4 &gt; T²₀.₉₉ (Khóa dự báo)
            </CardContent>
          </Card>
          <Card size="sm">
            <CardHeader>
              <CardDescription>Chuỗi Audit Trail</CardDescription>
              <CardTitle className="font-mono text-2xl text-emerald-600 dark:text-emerald-400">
                Verified
              </CardTitle>
            </CardHeader>
            <CardContent className="font-mono text-xs text-muted-foreground">
              {state.auditEvents.length} events · SHA-256 intact
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-5">
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FlaskConicalIcon className="size-4 text-primary" />
                Trạng thái Batch đang vận hành ({state.activeLab.name})
              </CardTitle>
              <CardDescription>
                Bấm vào một Batch để mở Giám sát Quá trình hoặc xem AI Proposal liên quan
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {state.batches.slice(0, 4).map((b) => (
                <div
                  key={b.id}
                  onClick={() => {
                    state.setSelectedBatchId(b.id)
                    state.setActiveModule("monitoring")
                  }}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border p-2.5 text-xs transition hover:border-primary/50 hover:bg-muted/40"
                >
                  <div>
                    <div className="flex items-center gap-2 font-medium">
                      <span className="font-mono">{b.id}</span>
                      <span>
                        {b.strainCode} · {b.targetProduct}
                      </span>
                      {b.oodStatus === "ood_alert" && (
                        <Badge variant="destructive" className="text-[10px]">
                          OOD Alert
                        </Badge>
                      )}
                      {b.isGoldenRef && (
                        <Badge variant="secondary" className="text-[10px]">
                          Golden Ref
                        </Badge>
                      )}
                    </div>
                    <div className="mt-0.5 text-muted-foreground">
                      {b.vesselCode} ({b.mode}) · {b.mediaFormulation} · EFT {b.eftHours}h
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <div>{b.titerGL ? `${b.titerGL} g/L` : "—"}</div>
                    <div className="text-[11px] text-muted-foreground">
                      T² {b.t2Score ?? "—"}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardCheckIcon className="size-4 text-amber-500" />
                Hàng đợi AI Proposal
              </CardTitle>
              <CardDescription>Không có hiệu lực cho tới khi được phê duyệt</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {state.proposals.slice(0, 3).map((p) => (
                <div
                  key={p.id}
                  onClick={() => onOpenProposalReview(p.id)}
                  className="cursor-pointer rounded-lg border p-2.5 text-xs transition hover:border-primary/50"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-mono font-semibold">{p.id}</span>
                    {statusBadge(p.status)}
                  </div>
                  <div className="mt-1 line-clamp-2 font-medium">{p.title}</div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (moduleId === "strains") {
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BeakerIcon className="size-4 text-primary" />
              Danh mục Strain, Target Product & Media Formulation
            </CardTitle>
            <CardDescription>
              Dữ liệu dùng chung cấp Organization; ngưỡng huấn luyện ML cách ly chặt theo từng Lab Model Cohort (ADR-0006)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {INITIAL_STRAINS.map((s) => (
              <div
                key={s.code}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge className="font-mono">{s.code}</Badge>
                    <span className="font-semibold italic">{s.species}</span>
                    <span className="text-muted-foreground">→ {s.targetProduct}</span>
                  </div>
                  <div className="text-muted-foreground">
                    Nguồn gốc: {s.origin} · Bảo quản: {s.storage}
                  </div>
                  <div className="font-mono text-[11px]">
                    Media Formulation hiện hành: <span className="text-foreground">{s.activeMedia}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge
                    variant={
                      s.cleanBatches >= 15
                        ? "default"
                        : s.cleanBatches >= 5
                        ? "secondary"
                        : "outline"
                    }
                  >
                    {s.cleanBatches} clean Batches · {s.cohortTier}
                  </Badge>
                  <span className="text-[11px] text-muted-foreground">
                    {s.cleanBatches < 15
                      ? "Khóa đề xuất parameter_adjustment"
                      : "Đủ điều kiện LightGBM + MAPIE"}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    )
  }

  if (moduleId === "batches") {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-card p-3 text-xs">
          <div>
            <div className="font-semibold">Ingestion Job & Mapping Profile (CSV / Excel Bioreactor)</div>
            <div className="text-muted-foreground">
              Nhập 2 pha (Staged Validation → Canonical QUDT + bảo lưu đơn vị gốc · ALCOA+ append-only)
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={state.role === "Auditor"}
            onClick={() =>
              state.setLastActionBanner(
                "Mô phỏng Ingestion Job: đã kiểm tra schema Sartorius BIOSTAT CSV (MP-SART-01) — 0 lỗi đơn vị, sẵn sàng cam kết."
              )
            }
          >
            <UploadIcon className="size-3.5" />
            Nhập CSV / Excel (Staged)
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Danh sách Batch & Experiment ({state.batches.length} bản ghi)</CardTitle>
            <CardDescription>
              Mẻ contaminated tự động loại khỏi tập huấn luyện Model Version nhưng vẫn giữ làm đối chứng sai lệch
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="py-2 pr-3 font-medium">Batch / Experiment</th>
                  <th className="py-2 pr-3 font-medium">Strain & Vessel</th>
                  <th className="py-2 pr-3 font-medium">Trạng thái</th>
                  <th className="py-2 pr-3 font-medium">EFT / Titer</th>
                  <th className="py-2 font-medium">Nguồn Ingestion</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {state.batches.map((b) => (
                  <tr
                    key={b.id}
                    onClick={() => {
                      state.setSelectedBatchId(b.id)
                      state.setActiveModule("monitoring")
                    }}
                    className={`cursor-pointer transition hover:bg-muted/40 ${
                      state.selectedBatchId === b.id ? "bg-primary/5" : ""
                    }`}
                  >
                    <td className="py-2.5 pr-3 font-mono">
                      <div className="font-semibold text-foreground">{b.id}</div>
                      <div className="text-[11px] text-muted-foreground">{b.experimentId}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div>
                        {b.strainCode} · {b.vesselCode}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {b.mode} · {b.mediaFormulation}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="flex flex-wrap gap-1">
                        <Badge
                          variant={
                            b.status === "contaminated"
                              ? "destructive"
                              : b.status === "running"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {b.status}
                        </Badge>
                        {b.oodStatus === "ood_alert" && (
                          <Badge variant="destructive">OOD</Badge>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 font-mono">
                      <div>{b.eftHours}h</div>
                      <div className="text-[11px] text-muted-foreground">
                        {b.titerGL ? `${b.titerGL} g/L` : "Chưa có mẫu"}
                      </div>
                    </td>
                    <td className="py-2.5 text-muted-foreground">{b.ingestionSource}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (moduleId === "monitoring") {
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  Giám sát Telemetry & Golden Batch Envelope —{" "}
                  <span className="font-mono text-primary">{state.selectedBatchId}</span>
                </CardTitle>
                <CardDescription>
                  Trục thời gian sinh học Elapsed Fermentation Time (EFT) · So sánh đa mẻ & MPCA OOD
                </CardDescription>
              </div>
              <Button
                size="xs"
                variant="outline"
                onClick={() => onOpenProposalReview("PROP-041")}
              >
                <SparklesIcon className="size-3 text-primary" />
                Xem AI Proposal PROP-041
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <FermentationChart
              alignmentMode={state.alignmentMode}
              onAlignmentModeChange={state.setAlignmentMode}
              showOodBatch={state.compareOodBatch}
              onToggleOodBatch={() => state.setCompareOodBatch((v) => !v)}
              compact={compactCharts}
              onInspectPoint={onAskAiFromChart}
            />
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardTitle>Dòng sự kiện Batch Event (B-2026-041)</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            {BATCH_EVENTS.map((ev) => (
              <div
                key={ev.eft}
                className={`rounded-md border p-2 text-xs ${
                  ev.type === "alert"
                    ? "border-amber-500/40 bg-amber-500/10"
                    : "bg-muted/30"
                }`}
              >
                <div className="flex items-center justify-between font-medium">
                  <span>{ev.label}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    EFT {ev.eft}h
                  </span>
                </div>
                <p className="mt-0.5 text-muted-foreground">{ev.detail}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    )
  }

  if (moduleId === "analysis") {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 lg:grid-cols-2">
          {/* In-domain Forecast Run */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Forecast Run — Batch B-2026-041</CardTitle>
                <Badge className="bg-emerald-600 text-white">In-Domain · N=19</Badge>
              </div>
              <CardDescription>
                Model Version <span className="font-mono">LGBM-AMY-09@v2</span> · MAPIE CV+ 90% Conformal Interval
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2 rounded-lg border bg-muted/30 p-3 font-mono">
                <div>
                  <div className="text-[11px] text-muted-foreground">Dự báo hiện trạng</div>
                  <div className="text-lg font-semibold">16.4 g/L</div>
                  <div className="text-[10px] text-muted-foreground">CI 90%: [15.5, 17.3]</div>
                </div>
                <div>
                  <div className="text-[11px] text-primary">Nếu áp dụng PROP-041</div>
                  <div className="text-lg font-semibold text-primary">18.3 g/L</div>
                  <div className="text-[10px] text-muted-foreground">CI 90%: [17.4, 19.2]</div>
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="font-medium text-muted-foreground">SHAP Top Drivers (Đóng góp đặc trưng)</div>
                {[
                  { label: "DO min (EFT 20–26h) = 24%", impact: "-1.4 g/L", width: "78%", neg: true },
                  { label: "Feed/RPM ratio = 0.048", impact: "-0.7 g/L", width: "52%", neg: true },
                  { label: "OD600 tại EFT 20h = 36.1", impact: "+1.1 g/L", width: "68%", neg: false },
                ].map((d) => (
                  <div key={d.label} className="space-y-0.5">
                    <div className="flex justify-between font-mono text-[11px]">
                      <span>{d.label}</span>
                      <span className={d.neg ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"}>
                        {d.impact}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full ${d.neg ? "bg-destructive/70" : "bg-primary"}`}
                        style={{ width: d.width }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <Button size="sm" variant="outline" onClick={() => onOpenProposalReview("PROP-041")}>
                Mở AI Proposal PROP-041 (parameter_adjustment)
              </Button>
            </CardContent>
          </Card>

          {/* OOD Suppressed Forecast */}
          <Card className="border-destructive/40">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-1.5 text-destructive">
                  <AlertTriangleIcon className="size-4" />
                  Khóa Dự báo OOD — Batch B-2026-044
                </CardTitle>
                <Badge variant="destructive">T² = 18.4 &gt; 12.6</Badge>
              </div>
              <CardDescription>
                Chính sách an toàn ADR-0006: Không hiển thị số dự báo điểm khi vượt miền phân bố
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="rounded-lg border border-dashed border-destructive/40 bg-destructive/5 p-3 text-center">
                <div className="font-mono text-sm font-semibold text-destructive">
                  POINT FORECAST SUPPRESSED (OUT-OF-DOMAIN)
                </div>
                <p className="mt-1 text-muted-foreground">
                  SPE = 4.92 · pH (6.31) và DO (11%) lệch ngoài hành lang Model Cohort. Đã tự động chuyển sang chẩn đoán sai lệch.
                </p>
              </div>
              <div className="rounded-md border bg-muted/30 p-2.5">
                <div className="font-medium">Đóng góp lệch MPCA lớn nhất:</div>
                <div className="mt-1 font-mono text-[11px] text-muted-foreground">
                  pH (54%) · DO % air sat (31%) · Base pump duty (15%) → Trùng khớp DTW 0.91 với B-2026-038 (contaminated)
                </div>
              </div>
              <Button size="sm" variant="destructive" onClick={() => onOpenProposalReview("PROP-044")}>
                Xem chẩn đoán PROP-044 (deviation_diagnosis)
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Classical DoE / RSM card */}
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>Classical DoE / RSM (Box-Behnken · EXP-2026-09)</CardTitle>
                <CardDescription>
                  MVP chạy CPU (`pydoe` + `statsmodels`), khởi tạo trực tiếp `Batch` trạng thái `planned`
                </CardDescription>
              </div>
              <Button
                size="sm"
                disabled={state.doeMaterialized || state.role === "Lab Operator" || state.role === "Auditor"}
                onClick={state.materializeDoeBatches}
              >
                {state.doeMaterialized ? "Đã khởi tạo Batch planned ✓" : "Khởi tạo Batch planned từ DoE"}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-3 text-xs font-mono">
            {[
              { run: "DoE #1", ph: "6.8", temp: "36°C", feed: "24 mL/h", type: "Factorial" },
              { run: "DoE #2 (Center)", ph: "7.0", temp: "37°C", feed: "28 mL/h", type: "Center ×3" },
              { run: "DoE #3", ph: "7.2", temp: "38°C", feed: "32 mL/h", type: "Factorial" },
            ].map((row) => (
              <div key={row.run} className="rounded-md border bg-muted/30 p-2.5">
                <div className="font-semibold text-foreground">{row.run}</div>
                <div className="mt-1 text-muted-foreground">
                  pH {row.ph} · {row.temp} · {row.feed}
                </div>
                <Badge variant="outline" className="mt-1.5 text-[10px]">
                  {row.type}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    )
  }

  if (moduleId === "assistant") {
    return (
      <Card className="flex h-[calc(100vh-14rem)] min-h-[460px] flex-col overflow-hidden">
        <AssistantThreadView
          state={state}
          onSelectProposal={onOpenProposalReview}
        />
      </Card>
    )
  }

  // Reports & Audit Trail
  const draftReport = state.proposals.find((p) => p.id === "PROP-041")
  const approvedReport = state.proposals.find((p) => p.id === "PROP-039")

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="relative overflow-hidden">
          {draftReport && draftReport.status !== "approved" && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="-rotate-12 select-none border-2 border-amber-500/35 px-4 py-1 font-mono text-lg font-bold tracking-widest text-amber-500/25">
                DRAFT — UNAPPROVED
              </span>
            </div>
          )}
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2">
                <FileCheck2Icon className="size-4 text-primary" />
                Bản xuất Báo cáo Kỹ thuật (PDF / DOCX)
              </CardTitle>
              {approvedReport && statusBadge(approvedReport.status)}
            </div>
            <CardDescription>
              Bản chưa duyệt tự động đóng dấu watermark DRAFT (ADR-0002)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <div className="rounded-md border bg-muted/30 p-2.5">
              <div className="font-semibold">EXP-2026-07 — Tổng kết lên men α-Amylase (BS-VN14)</div>
              <div className="mt-1 text-muted-foreground">
                Ký duyệt bởi TS. Nguyễn Minh Khoa · Đã gỡ watermark · Mã băm Evidence: sha256:1d8e...88a1
              </div>
            </div>
            <div className="rounded-md border border-dashed border-amber-500/40 bg-amber-500/5 p-2.5">
              <div className="font-semibold">Bản nháp EXP-2026-08 (Chờ duyệt PROP-041 & PROP-044)</div>
              <div className="mt-1 text-muted-foreground">
                Trạng thái hiện tại của PROP-041: <strong>{draftReport?.status}</strong> —{" "}
                {draftReport?.status === "approved"
                  ? "Đã đủ điều kiện gỡ watermark."
                  : "Xuất thử sẽ kèm dấu mờ DRAFT — UNAPPROVED."}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpenIcon className="size-4 text-primary" />
              Knowledge Documents (Closed-Corpus RAG)
            </CardTitle>
            <CardDescription>
              Chỉ phiên bản `active` được đưa vào truy hồi RAG (ADR-0005)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {KNOWLEDGE_DOCS.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between gap-2 rounded-md border p-2">
                <div>
                  <div className="font-medium">
                    <span className="font-mono text-primary">{doc.code}</span> {doc.version} — {doc.title}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    Phạm vi: {doc.scope} · Cập nhật: {doc.updatedAt} · {doc.chunksIndexed} chunks
                  </div>
                </div>
                <Badge variant={doc.status === "active" ? "default" : "secondary"}>
                  {doc.status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HistoryIcon className="size-4 text-primary" />
            Immutable Audit Trail (Chuỗi hash SHA-256 · Append-only)
          </CardTitle>
          <CardDescription>
            Mọi hành động Phê duyệt / Từ chối / Tạo v2 / Khởi tạo DoE đều tự động nối chuỗi hash trực tiếp bên dưới
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 font-mono text-xs">
          {state.auditEvents.map((ev) => (
            <div key={ev.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/20 p-2">
              <div>
                <span className="font-semibold text-primary">{ev.id}</span>{" "}
                <span className="text-foreground">{ev.action}</span>{" "}
                <span className="text-muted-foreground">→ {ev.target}</span>
                <div className="font-sans text-[11px] text-muted-foreground">
                  {ev.actor} ({ev.role}) · {ev.detail}
                </div>
              </div>
              <div className="text-right text-[10px] text-muted-foreground">
                <div>hash: {ev.hashPrefix}</div>
                <div>prev: {ev.prevHashPrefix}</div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
