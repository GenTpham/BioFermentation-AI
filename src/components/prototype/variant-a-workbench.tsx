"use client"

import { useState } from "react"
import {
  ActivityIcon,
  BeakerIcon,
  BotIcon,
  Building2Icon,
  ChevronRightIcon,
  FileTextIcon,
  FlaskConicalIcon,
  LayoutDashboardIcon,
  PanelLeftIcon,
  PanelRightIcon,
  RotateCcwIcon,
  ShieldAlertIcon,
  SparklesIcon,
  TrendingUpIcon,
  XIcon,
} from "lucide-react"

import { ThemeToggle } from "@/components/theme-toggle"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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

export function VariantAWorkbench({ state }: { state: PrototypeState }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [rightDrawer, setRightDrawer] = useState<"none" | "assistant" | "proposals">("none")

  const selectedProposal =
    state.proposals.find((p) => p.id === state.selectedProposalId) ?? state.proposals[0]

  function openProposalQueue(id: string) {
    state.setSelectedProposalId(id)
    setRightDrawer("proposals")
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      {/* Collapsible Grouped Left Sidebar */}
      {sidebarOpen && (
        <aside className="flex w-64 shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground">
          <div className="border-b p-3">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <FlaskConicalIcon className="size-4" />
              </div>
              <div className="min-w-0">
                <div className="truncate font-heading text-sm font-semibold">BioFermentation AI</div>
                <div className="truncate text-[11px] text-muted-foreground">
                  {state.activeLab.org}
                </div>
              </div>
            </div>

            <div className="mt-2.5">
              <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Phạm vi Lab (RLS Isolation)
              </label>
              <select
                value={state.labId}
                onChange={(e) => state.setLabId(e.target.value)}
                className="w-full rounded-md border bg-background px-2 py-1.5 text-xs"
              >
                {LABS.map((lab) => (
                  <option key={lab.id} value={lab.id}>
                    {lab.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <nav className="flex-1 space-y-4 overflow-y-auto p-2.5">
            {(
              [
                ["operations", "Vận hành Lab"],
                ["intelligence", "Phân tích & AI"],
                ["governance", "Quản trị & Hồ sơ"],
              ] as const
            ).map(([group, heading]) => (
              <div key={group}>
                <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {heading}
                </div>
                <div className="space-y-0.5">
                  {MODULES.filter((m) => m.group === group).map((m) => {
                    const Icon = MODULE_ICONS[m.id]
                    const active = state.activeModule === m.id
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => state.setActiveModule(m.id)}
                        className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition ${
                          active
                            ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground"
                            : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <Icon className="size-4 text-primary" />
                          <span>{m.label}</span>
                        </span>
                        {m.id === "reports" && state.pendingProposals.length > 0 && (
                          <Badge variant="outline" className="h-4 px-1.5 text-[10px]">
                            {state.pendingProposals.length}
                          </Badge>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Role Switcher Footer */}
          <div className="border-t p-3 text-xs">
            <div className="mb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <span>Vai trò thử nghiệm (RBAC)</span>
              <button
                type="button"
                onClick={state.resetPrototype}
                title="Đặt lại trạng thái mẫu"
                className="text-muted-foreground hover:text-foreground"
              >
                <RotateCcwIcon className="size-3" />
              </button>
            </div>
            <select
              value={state.role}
              onChange={(e) => state.setRole(e.target.value as UserRole)}
              className="w-full rounded-md border bg-background px-2 py-1.5 text-xs font-medium"
            >
              {(Object.keys(ROLE_PERSONAS) as UserRole[]).map((r) => (
                <option key={r} value={r}>
                  {r} — {ROLE_PERSONAS[r].name}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[10px] leading-snug text-muted-foreground">
              {state.persona.permissions}
            </p>
          </div>
        </aside>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b bg-card/60 px-3">
          <div className="flex items-center gap-2">
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle sidebar"
            >
              <PanelLeftIcon className="size-4" />
            </Button>
            <div className="flex items-center gap-1.5 text-xs">
              <Building2Icon className="size-3.5 text-muted-foreground" />
              <span className="hidden text-muted-foreground sm:inline">{state.activeLab.name}</span>
              <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:inline" />
              <span className="font-heading font-semibold">
                {MODULES.find((m) => m.id === state.activeModule)?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              size="xs"
              variant={rightDrawer === "proposals" ? "default" : "outline"}
              onClick={() =>
                setRightDrawer((d) => (d === "proposals" ? "none" : "proposals"))
              }
            >
              <ShieldAlertIcon className="size-3.5 text-amber-500" />
              Hàng đợi duyệt ({state.pendingProposals.length})
            </Button>
            <Button
              size="xs"
              variant={rightDrawer === "assistant" ? "default" : "outline"}
              onClick={() =>
                setRightDrawer((d) => (d === "assistant" ? "none" : "assistant"))
              }
            >
              <SparklesIcon className="size-3.5" />
              Trợ lý AI
              <PanelRightIcon className="size-3.5" />
            </Button>
            <ThemeToggle />
          </div>
        </header>

        {/* VARIANT A SIGNATURE: Sticky Top Governance Banner */}
        {state.pendingProposals.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/35 bg-amber-500/10 px-4 py-2 text-xs">
            <div className="flex items-center gap-2">
              <ShieldAlertIcon className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                <strong>{state.pendingProposals.length} AI Proposal đang chờ Domain Reviewer phê duyệt</strong>{" "}
                — mọi khuyến nghị AI đều không có hiệu lực vận hành cho đến khi ký duyệt điện tử.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {state.pendingProposals.map((p) => (
                <Button
                  key={p.id}
                  size="xs"
                  variant="outline"
                  className="border-amber-500/40 bg-background"
                  onClick={() => openProposalQueue(p.id)}
                >
                  Thẩm định {p.id}
                </Button>
              ))}
            </div>
          </div>
        )}

        {state.lastActionBanner && (
          <div className="flex items-center justify-between border-b bg-primary/10 px-4 py-1.5 text-xs text-primary">
            <span>{state.lastActionBanner}</span>
            <button
              type="button"
              onClick={() => state.setLastActionBanner(null)}
              className="opacity-70 hover:opacity-100"
            >
              <XIcon className="size-3.5" />
            </button>
          </div>
        )}

        {/* Workspace Body + Optional Contextual Right Drawer */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <main className="flex-1 overflow-y-auto p-4 pb-20">
            <div className="mx-auto max-w-5xl">
              <ModuleContentView
                moduleId={state.activeModule}
                state={state}
                onOpenProposalReview={openProposalQueue}
                onAskAiFromChart={(pt) => {
                  state.sendAssistantMessage(
                    `Phân tích điểm Telemetry tại EFT ${pt.eft}h của Batch ${state.selectedBatchId} (DO=${pt.doPct}%, pH=${pt.ph})`
                  )
                  setRightDrawer("assistant")
                }}
              />
            </div>
          </main>

          {/* Right Slide-Over Drawer: Contextual Copilot OR Governance Queue */}
          {rightDrawer !== "none" && (
            <aside className="flex w-[400px] max-w-[90vw] shrink-0 flex-col border-l bg-card">
              <div className="flex items-center justify-between border-b px-3 py-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  {rightDrawer === "assistant" ? (
                    <>
                      <BotIcon className="size-4 text-primary" />
                      <span>Trợ lý AI ngữ cảnh ({state.selectedBatchId})</span>
                    </>
                  ) : (
                    <>
                      <ShieldAlertIcon className="size-4 text-amber-500" />
                      <span>Hàng đợi thẩm định AI Proposal</span>
                    </>
                  )}
                </div>
                <Button size="icon-xs" variant="ghost" onClick={() => setRightDrawer("none")}>
                  <XIcon className="size-3.5" />
                </Button>
              </div>

              {rightDrawer === "assistant" ? (
                <div className="min-h-0 flex-1">
                  <AssistantThreadView
                    state={state}
                    compact
                    onSelectProposal={(id) => openProposalQueue(id)}
                    onNavigate={(m) => {
                      state.setActiveModule(m)
                      setRightDrawer("none")
                    }}
                  />
                </div>
              ) : (
                <div className="flex-1 space-y-3 overflow-y-auto p-3 pb-20">
                  <div className="flex flex-wrap gap-1.5">
                    {state.proposals.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => state.setSelectedProposalId(p.id)}
                        className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] transition ${
                          selectedProposal.id === p.id
                            ? "border-primary bg-primary/10 font-semibold"
                            : "bg-muted/30 hover:bg-muted"
                        }`}
                      >
                        <span className="font-mono">{p.id}</span>
                        {statusBadge(p.status)}
                      </button>
                    ))}
                  </div>
                  <ProposalDecisionControls proposal={selectedProposal} state={state} />
                </div>
              )}
            </aside>
          )}
        </div>
      </div>
    </div>
  )
}
