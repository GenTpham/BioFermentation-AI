"use client"

// THROWAWAY PROTOTYPE — Ticket #13:
// Three structurally distinct variants of BioFermentation AI's 7-screen UI information
// architecture & AI Proposal approval UX, switchable via ?variant=A|B|C on /prototype/ia.

import { useSearchParams } from "next/navigation"

import { useBiofermPrototypeState } from "./bioferm-prototype-data"
import { PrototypeSwitcher, type PrototypeVariantMeta } from "./prototype-switcher"
import { VariantAWorkbench } from "./variant-a-workbench"
import { VariantBStudio } from "./variant-b-studio"
import { VariantCMissionControl } from "./variant-c-mission-control"

const VARIANTS: PrototypeVariantMeta[] = [
  { key: "A", name: "Lab Workbench (Sidebar + Top Banner + Drawer)" },
  { key: "B", name: "Split-Pane Research Studio (Icon Rail + Bottom Dock)" },
  { key: "C", name: "AI-First Mission Control (Top Bar + Artifact Stage)" },
]

export function BiofermIaPrototype({ initialVariant }: { initialVariant?: string }) {
  const searchParams = useSearchParams()
  const raw = (searchParams.get("variant") ?? initialVariant ?? "A").toUpperCase()
  const variant = raw === "B" || raw === "C" ? raw : "A"

  // Shared in-memory state survives variant flips so you can compare layouts mid-workflow.
  const state = useBiofermPrototypeState()

  return (
    <>
      {variant === "A" && <VariantAWorkbench state={state} />}
      {variant === "B" && <VariantBStudio state={state} />}
      {variant === "C" && <VariantCMissionControl state={state} />}
      <PrototypeSwitcher variants={VARIANTS} current={variant} />
    </>
  )
}
