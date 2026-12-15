"use client"

import { useEffect, useState, useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

const GLYPHS = ["·", "✢", "✳", "✶", "✻", "✽"]
// Forward then back without repeating the ends: · ✢ ✳ ✶ ✻ ✽ ✻ ✶ ✳ ✢
export const FRAMES = [...GLYPHS, ...GLYPHS.slice(1, -1).reverse()]

const REDUCED = "(prefers-reduced-motion: reduce)"

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(REDUCED)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

export function StarSpinner({ className, label = "Assistant is responding" }: { className?: string; label?: string }) {
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(REDUCED).matches, () => false)
  const [frame, setFrame] = useState(0)

  useEffect(() => {
    if (reduced) return
    const id = setInterval(() => setFrame((f) => (f + 1) % FRAMES.length), 120)
    return () => clearInterval(id)
  }, [reduced])

  return (
    <span
      role="status"
      aria-label={label}
      className={cn("inline-flex w-4 justify-center text-primary motion-safe:animate-pulse", className)}
    >
      <span aria-hidden>{reduced ? "✻" : FRAMES[frame]}</span>
    </span>
  )
}
