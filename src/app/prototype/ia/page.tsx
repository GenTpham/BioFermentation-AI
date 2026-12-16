import { Suspense } from "react"

import { BiofermIaPrototype } from "@/components/prototype/bioferm-ia-prototype"

// THROWAWAY PROTOTYPE ROUTE for Issue #13 — do not ship to production.
export default function PrototypeIaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh items-center justify-center text-sm text-muted-foreground">
          Loading BioFermentation AI UI Prototype...
        </div>
      }
    >
      <BiofermIaPrototype />
    </Suspense>
  )
}
