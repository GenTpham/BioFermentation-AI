"use client"

import { useEffect, useState } from "react"
import {
  ActivityIcon,
  BeakerIcon,
  BotIcon,
  CheckCircle2Icon,
  CommandIcon,
  FileTextIcon,
  FlaskConicalIcon,
  LayoutDashboardIcon,
  Maximize2Icon,
  Minimize2Icon,
  RotateCcwIcon,
  SearchIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TrendingUpIcon,
  XIcon,
} from "lucide-react"

import { ThemeToggle } from "@/components/theme-toggle"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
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

export function VariantCMissionControl({ state }: { state: PrototypeState }) {
  const [stageExpanded, setStageExpanded] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [commandQuery, setCommandQuery] = useState("")
  const [signoffModalOpen, setSignoffModalOpen] = useState(false)

  const selectedProposal =
    state.proposals.find((p) => p.id === state.selectedProposalId) ?? state.proposals[0]

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setCommandOpen((o) => !o)
      } else if (e.key === "Escape") {
        setCommandOpen(false)
        setSignoffModalOpen(false)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  function openSignoffModal(id: string) {
    state.setSelectedProposalId(id)
    setSignoffModalOpen(true)
  }

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-background text-foreground">
      {/* VARIANT C SIGNATURE: Zero Sidebar — Full-Bleed Top Module Bar + Command Palette */}
      <header className="shrink-0 border-b bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <div className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <SparklesIcon className="size-3.5" />
              </div>
              <span className="font-heading text-sm font-semibold">BioFermentation AI</span>
            </div>

            <select
              value={state.labId}
              onChange={(e) => state.setLabId(e.target.value)}
              className="rounded-md border bg-muted/40 px-2 py-1 text-xs"
            >
              {LABS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="hidden items-center gap-2 rounded-md border bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground transition hover:border-primary/40 hover:text-foreground md:inline-flex"
            >
              <SearchIcon className="size-3.5" />
              <span>Nhảy nhanh Batch / Strain / Proposal...</span>
              <kbd className="rounded border bg-background px-1 font-mono text-[10px]">Ctrl K</kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={state.role}
              onChange={(e) => state.setRole(e.target.value as UserRole)}
              className="rounded-md border bg-background px-2 py-1 text-xs font-medium"
            >
              {(Object.keys(ROLE_PERSONAS) as UserRole[]).map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <Button
              size="xs"
              variant={state.pendingProposals.length > 0 ? "default" : "outline"}
              onClick={() => openSignoffModal(state.pendingProposals[0]?.id ?? "PROP-041")}
            >
              <ShieldAlertIcon className="size-3.5" />
              Ký duyệt ({state.pendingProposals.length})
            </Button>
            <Button size="icon-xs" variant="ghost" onClick={state.resetPrototype} title="Reset">
              <RotateCcwIcon className="size-3.5" />
            </Button>
            <ThemeToggle />
          </div>
        </div>

        {/* Horizontal 7-Module Pill Strip */}
        <nav className="flex items-center gap-1 overflow-x-auto border-t bg-muted/25 px-3 py-1.5">
          {MODULES.map((m) => {
            const Icon = MODULE_ICONS[m.id]
            const active = state.activeModule === m.id
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  state.setActiveModule(m.id)
                  if (m.id === "assistant") setStageExpanded(false)
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs transition ${
                  active
                    ? "bg-primary text-primary-foreground font-medium shadow-xs"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="size-3.5" />
                <span>{m.shortLabel}</span>
              </button>
            )
          })}
        </nav>
      </header>

      {state.lastActionBanner && (
        <div className="flex items-center justify-between border-b bg-primary/10 px-4 py-1 text-xs text-primary">
          <span>{state.lastActionBanner}</span>
          <button type="button" onClick={() => state.setLastActionBanner(null)}>
            <XIcon className="size-3.5" />
          </button>
        </div>
      )}

      {/* VARIANT C SIGNATURE: AI-First Command Thread (Left) Driving Synchronized Live Artifact Stage (Right) */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Persistent AI-Elements Command Hub */}
        {!stageExpanded && (
          <section className="flex min-h-0 w-full flex-col border-r bg-card/40 lg:w-[43%]">
            <div className="flex items-center justify-between border-b px-3 py-2 text-xs">
              <div className="flex items-center gap-1.5 font-semibold">
                <BotIcon className="size-4 text-primary" />
                <span>Assistant Thread · Trung tâm Điều phối AI</span>
              </div>
              <Badge variant="outline" className="font-mono text-[10px]">
                9 Curated Tools · Zero SQL
              </Badge>
            </div>

            {/* Inline AI-Elements Style Confirmation Cards Strip inside the AI Hub */}
            {state.pendingProposals.length > 0 && (
              <div className="space-y-1.5 border-b bg-amber-500/8 p-2.5 text-xs">
                <div className="flex items-center justify-between text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                  <span className="inline-flex items-center gap-1">
                    <ShieldAlertIcon className="size-3.5" />
                    Thẻ xác nhận AI Proposal (Bắt buộc phê duyệt)
                  </span>
                  <span>{state.pendingProposals.length} chờ ký</span>
                </div>
                <div className="grid gap-1.5">
                  {state.pendingProposals.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 rounded-md border border-amber-500/35 bg-card px-2.5 py-1.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-semibold text-primary">{p.id}</span>
                          <span className="truncate font-medium">{p.title}</span>
                        </div>
                        <div className="font-mono text-[10px] text-muted-foreground">
                          {p.citations.length} verified citations · {p.evidenceHash}
                        </div>
                      </div>
                      <Button size="xs" onClick={() => openSignoffModal(p.id)}>
                        Ký duyệt
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="min-h-0 flex-1 pb-12">
              <AssistantThreadView
                state={state}
                onSelectProposal={openSignoffModal}
              />
            </div>
          </section>
        )}

        {/* Right Live Artifact / Module Stage */}
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
          <div className="flex items-center justify-between border-b bg-muted/20 px-4 py-2 text-xs">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="font-mono text-[10px]">
                ARTIFACT STAGE
              </Badge>
              <span className="font-heading font-semibold">
                {MODULES.find((m) => m.id === state.activeModule)?.label}
              </span>
              <span className="hidden text-muted-foreground sm:inline">
                ({MODULES.find((m) => m.id === state.activeModule)?.enLabel})
              </span>
            </div>
            <Button
              size="xs"
              variant="ghost"
              onClick={() => setStageExpanded((v) => !v)}
            >
              {stageExpanded ? (
                <>
                  <Minimize2Icon className="size-3.5" />
                  Hiện Trợ lý AI
                </>
              ) : (
                <>
                  <Maximize2Icon className="size-3.5" />
                  Mở toàn màn hình
                </>
              )}
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 pb-20">
            <ModuleContentView
              moduleId={state.activeModule === "assistant" ? "monitoring" : state.activeModule}
              state={state}
              compactCharts={!stageExpanded}
              onOpenProposalReview={openSignoffModal}
              onAskAiFromChart={(pt) => {
                setStageExpanded(false)
                state.sendAssistantMessage(
                  `Giải thích diễn biến tại EFT ${pt.eft}h (DO ${pt.doPct}%, pH ${pt.ph}) trên Batch ${state.selectedBatchId}`
                )
              }}
            />
          </div>
        </main>
      </div>

      {/* VARIANT C SIGNATURE: Formal Electronic Sign-Off Gate Modal */}
      {signoffModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border bg-card shadow-2xl">
            <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-3">
              <div>
                <div className="flex items-center gap-2 font-heading text-sm font-semibold">
                  <ShieldCheckIcon className="size-4 text-primary" />
                  Cổng Ký duyệt Điện tử — AI Proposal Governance Gate
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Phân tách tuyệt đối câu trả lời tham khảo và AI Proposal có hiệu lực · Hash-chained Audit Trail (ADR-0002)
                </div>
              </div>
              <Button size="icon-xs" variant="ghost" onClick={() => setSignoffModalOpen(false)}>
                <XIcon className="size-4" />
              </Button>
            </div>

            <div className="flex flex-wrap gap-1.5 border-b px-4 py-2">
              {state.proposals.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => state.setSelectedProposalId(p.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition ${
                    selectedProposal.id === p.id
                      ? "border-primary bg-primary/10 font-semibold"
                      : "hover:bg-muted"
                  }`}
                >
                  <span className="font-mono">{p.id}</span>
                  {statusBadge(p.status)}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <ProposalDecisionControls proposal={selectedProposal} state={state} />
            </div>

            <div className="flex items-center justify-between border-t bg-muted/30 px-4 py-2 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2Icon className="size-3.5 text-emerald-500" />
                Người dùng hiện tại: <strong>{state.persona.name}</strong> ({state.role})
              </span>
              <Button size="xs" variant="outline" onClick={() => setSignoffModalOpen(false)}>
                Đóng cổng duyệt
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Command Palette Overlay (Ctrl+K) */}
      {commandOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 pt-20 p-4 backdrop-blur-xs"
          onClick={() => setCommandOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-xl border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b px-3 py-2">
              <CommandIcon className="size-4 text-muted-foreground" />
              <Input
                autoFocus
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Tìm nhanh Batch (B-2026-041), AI Proposal (PROP-044), hoặc Module..."
                className="border-0 shadow-none focus-visible:ring-0"
              />
            </div>
            <div className="max-h-72 space-y-1 overflow-y-auto p-2 text-xs">
              {MODULES.filter((m) =>
                `${m.label} ${m.enLabel}`.toLowerCase().includes(commandQuery.toLowerCase())
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    state.setActiveModule(m.id)
                    setCommandOpen(false)
                  }}
                  className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left hover:bg-muted"
                >
                  <span>Module: {m.label}</span>
                  <span className="text-muted-foreground">{m.enLabel}</span>
                </button>
              ))}
              {state.proposals
                .filter((p) =>
                  `${p.id} ${p.title}`.toLowerCase().includes(commandQuery.toLowerCase())
                )
                .map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      openSignoffModal(p.id)
                      setCommandOpen(false)
                    }}
                    className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left hover:bg-muted"
                  >
                    <span className="truncate">
                      <strong className="font-mono text-primary">{p.id}</strong> — {p.title}
                    </span>
                    {statusBadge(p.status)}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
