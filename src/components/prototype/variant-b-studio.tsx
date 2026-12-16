"use client"

import { useState } from "react"
import {
  ActivityIcon,
  BeakerIcon,
  BookOpenIcon,
  BotIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  FileTextIcon,
  FlaskConicalIcon,
  HistoryIcon,
  LayoutDashboardIcon,
  RotateCcwIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  TrendingUpIcon,
  XIcon,
} from "lucide-react"

import { ThemeToggle } from "@/components/theme-toggle"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  KNOWLEDGE_DOCS,
  LABS,
  MODULES,
  ROLE_PERSONAS,
  type ModuleId,
  type PrototypeState,
  type UserRole,
} from "./bioferm-prototype-data"
import {
  AssistantThreadView,
  ModuleContentView,
  ProposalDecisionControls,
  statusBadge,
} from "./module-panels"

const MODULE_ICONS: Record<ModuleId, React.ComponentType<{ className?: string }>> = {
  overview: LayoutDashboardIcon,
  strains: BeakerIcon,
  batches: FlaskConicalIcon,
  monitoring: ActivityIcon,
  analysis: TrendingUpIcon,
  assistant: BotIcon,
  reports: FileTextIcon,
}

export function VariantBStudio({ state }: { state: PrototypeState }) {
  const [inspectorTab, setInspectorTab] = useState<"ai" | "evidence" | "audit">("ai")
  const [dockOpen, setDockOpen] = useState(false)

  const selectedProposal =
    state.proposals.find((p) => p.id === state.selectedProposalId) ?? state.proposals[0]

  function openInDock(id: string) {
    state.setSelectedProposalId(id)
    setDockOpen(true)
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      {/* VARIANT B SIGNATURE: Ultra-Slim 56px Icon Rail */}
      <aside className="flex w-14 shrink-0 flex-col items-center justify-between border-r bg-sidebar py-2.5">
        <div className="flex flex-col items-center gap-2">
          <div
            title="BioFermentation AI — Research Studio"
            className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs"
          >
            <FlaskConicalIcon className="size-4" />
          </div>

          <div className="my-1 h-px w-7 bg-border" />

          {MODULES.map((m, idx) => {
            const Icon = MODULE_ICONS[m.id]
            const active = state.activeModule === m.id
            return (
              <button
                key={m.id}
                type="button"
                title={`${idx + 1}. ${m.label} (${m.enLabel})`}
                onClick={() => state.setActiveModule(m.id)}
                className={`group relative flex size-10 flex-col items-center justify-center rounded-lg transition ${
                  active
                    ? "bg-primary/15 text-primary ring-1 ring-primary/40"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="size-4" />
                <span className="mt-0.5 text-[9px] font-medium leading-none">{m.shortLabel.slice(0, 6)}</span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-col items-center gap-2">
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={state.resetPrototype}
            title="Đặt lại trạng thái mẫu"
          >
            <RotateCcwIcon className="size-3.5" />
          </Button>
          <ThemeToggle />
        </div>
      </aside>

      {/* Main Studio Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact 44px Studio Header with Breadcrumb + Role/Lab Inline Selectors */}
        <header className="flex h-11 shrink-0 items-center justify-between gap-2 border-b bg-card/70 px-3 text-xs">
          <div className="flex min-w-0 items-center gap-2">
            <select
              value={state.labId}
              onChange={(e) => state.setLabId(e.target.value)}
              className="rounded border bg-background px-2 py-1 text-xs font-medium"
            >
              {LABS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
            <span className="text-muted-foreground">/</span>
            <span className="truncate font-heading font-semibold">
              {MODULES.find((m) => m.id === state.activeModule)?.label}
            </span>
            <Badge variant="outline" className="hidden font-mono text-[10px] sm:inline-flex">
              Batch: {state.selectedBatchId}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={state.role}
              onChange={(e) => state.setRole(e.target.value as UserRole)}
              className="rounded border bg-background px-2 py-1 text-xs"
            >
              {(Object.keys(ROLE_PERSONAS) as UserRole[]).map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <Badge variant="secondary" className="hidden font-mono text-[10px] md:inline-flex">
              {state.persona.name}
            </Badge>
          </div>
        </header>

        {state.lastActionBanner && (
          <div className="flex items-center justify-between border-b bg-primary/10 px-3 py-1 text-xs text-primary">
            <span>{state.lastActionBanner}</span>
            <button type="button" onClick={() => state.setLastActionBanner(null)}>
              <XIcon className="size-3.5" />
            </button>
          </div>
        )}

        {/* VARIANT B SIGNATURE: Always-On Dual-Pane Analytical Split (58% Canvas / 42% Live Inspector) */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Left Scientific Canvas */}
          <main className="flex min-w-0 flex-[58] flex-col overflow-y-auto border-r p-3.5 pb-24">
            {/* Inline Object-Level Warning Strip (instead of top global banner) */}
            {state.pendingProposals.length > 0 && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/8 px-3 py-2 text-xs">
                <div className="flex items-center gap-2">
                  <ShieldAlertIcon className="size-4 text-amber-600 dark:text-amber-400" />
                  <span>
                    Có <strong>{state.pendingProposals.length} đề xuất AI chưa duyệt</strong> gắn với Experiment hiện tại (không có hiệu lực vận hành).
                  </span>
                </div>
                <Button size="xs" variant="outline" onClick={() => openInDock(state.pendingProposals[0].id)}>
                  Mở Dock thẩm định ↓
                </Button>
              </div>
            )}

            <ModuleContentView
              moduleId={state.activeModule}
              state={state}
              compactCharts
              onOpenProposalReview={openInDock}
              onAskAiFromChart={(pt) => {
                setInspectorTab("ai")
                state.sendAssistantMessage(
                  `So sánh điểm EFT ${pt.eft}h của Batch ${state.selectedBatchId} (DO=${pt.doPct}%, pH=${pt.ph}) với Golden Batch Envelope.`
                )
              }}
            />
          </main>

          {/* Right Persistent Evidence & AI Inspector */}
          <aside className="hidden min-h-0 flex-[42] flex-col bg-muted/15 lg:flex">
            <div className="flex items-center justify-between border-b bg-card px-2.5 py-1.5">
              <div className="flex items-center gap-1">
                <Button
                  size="xs"
                  variant={inspectorTab === "ai" ? "default" : "ghost"}
                  onClick={() => setInspectorTab("ai")}
                >
                  <BotIcon className="size-3.5" />
                  Trợ lý AI
                </Button>
                <Button
                  size="xs"
                  variant={inspectorTab === "evidence" ? "default" : "ghost"}
                  onClick={() => setInspectorTab("evidence")}
                >
                  <BookOpenIcon className="size-3.5" />
                  Evidence & SOP
                </Button>
                <Button
                  size="xs"
                  variant={inspectorTab === "audit" ? "default" : "ghost"}
                  onClick={() => setInspectorTab("audit")}
                >
                  <HistoryIcon className="size-3.5" />
                  Audit ({state.auditEvents.length})
                </Button>
              </div>
              <Badge variant="outline" className="font-mono text-[10px]">
                Split Inspector
              </Badge>
            </div>

            {inspectorTab === "ai" && (
              <div className="min-h-0 flex-1 pb-14">
                <AssistantThreadView
                  state={state}
                  compact
                  onSelectProposal={openInDock}
                />
              </div>
            )}

            {inspectorTab === "evidence" && (
              <div className="flex-1 space-y-3 overflow-y-auto p-3 pb-24 text-xs">
                <div className="rounded-lg border bg-card p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Evidence Snapshot đang chọn</span>
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      {selectedProposal.id}
                    </Badge>
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {selectedProposal.citations.map((c) => (
                      <div key={c.id} className="rounded border bg-muted/30 p-2">
                        <div className="flex items-center justify-between font-mono text-[11px] text-primary">
                          <span>[{c.id}]</span>
                          <ShieldCheckIcon className="size-3 text-emerald-500" />
                        </div>
                        <div className="mt-0.5 font-medium">{c.label}</div>
                        <p className="mt-0.5 text-muted-foreground">{c.snippet}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border bg-card p-3">
                  <div className="font-semibold">SOPs kích hoạt trong Closed RAG</div>
                  <div className="mt-2 space-y-1.5">
                    {KNOWLEDGE_DOCS.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between rounded border p-2">
                        <div>
                          <div className="font-mono text-[11px] font-medium">
                            {doc.code} {doc.version}
                          </div>
                          <div className="text-muted-foreground">{doc.title}</div>
                        </div>
                        <Badge variant={doc.status === "active" ? "default" : "secondary"}>
                          {doc.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {inspectorTab === "audit" && (
              <div className="flex-1 space-y-2 overflow-y-auto p-3 pb-24 font-mono text-xs">
                {state.auditEvents.map((ev) => (
                  <div key={ev.id} className="rounded-md border bg-card p-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-primary">{ev.action}</span>
                      <span className="text-[10px] text-muted-foreground">{ev.timestamp}</span>
                    </div>
                    <div className="mt-0.5 font-sans text-[11px] text-foreground">
                      {ev.target} — {ev.detail}
                    </div>
                    <div className="mt-1 text-[10px] text-muted-foreground">
                      {ev.actor} · sha256:{ev.hashPrefix} ← {ev.prevHashPrefix}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>

        {/* VARIANT B SIGNATURE: Collapsible Bottom Governance Dock */}
        <div className="shrink-0 border-t bg-card shadow-lg">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-2 text-xs font-medium hover:bg-muted/40"
          >
            <div className="flex items-center gap-2">
              <ShieldAlertIcon
                className={`size-4 ${
                  state.pendingProposals.length > 0 ? "text-amber-500" : "text-emerald-500"
                }`}
              />
              <span>
                Governance Dock — AI Proposal Queue ({state.pendingProposals.length} chờ duyệt / {state.proposals.length} tổng)
              </span>
              <Badge variant="outline" className="font-mono text-[10px]">
                {selectedProposal.id}
              </Badge>
            </div>
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              {dockOpen ? "Thu gọn" : "Mở thẩm định"}
              {dockOpen ? <ChevronDownIcon className="size-4" /> : <ChevronUpIcon className="size-4" />}
            </span>
          </button>

          {dockOpen && (
            <div className="grid max-h-[42vh] gap-3 overflow-y-auto border-t p-3 pb-14 md:grid-cols-12">
              <div className="space-y-1.5 md:col-span-4">
                {state.proposals.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => state.setSelectedProposalId(p.id)}
                    className={`w-full rounded-md border p-2 text-left text-xs transition ${
                      selectedProposal.id === p.id
                        ? "border-primary bg-primary/8"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono font-semibold">{p.id}</span>
                      {statusBadge(p.status)}
                    </div>
                    <div className="mt-1 line-clamp-1 text-muted-foreground">{p.title}</div>
                  </button>
                ))}
              </div>
              <div className="md:col-span-8">
                <ProposalDecisionControls proposal={selectedProposal} state={state} compact />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
