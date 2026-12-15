"use client"

import { type ReactNode, useEffect, useState, useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

// The "Chatbot" logo head: eyes look left and right, blink, and the antenna pulses.
const head = (eyes: ReactNode, antenna = 1) => (
  <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
    <rect x="2.5" y="5.5" width="11" height="8" rx="2.5" />
    <path d="M8 5.5V3.6" />
    <circle cx="8" cy="2.6" r="1" fill="currentColor" stroke="none" opacity={antenna} />
    {eyes}
  </svg>
)
const eyes = (dx: number) => (
  <>
    <circle cx={6 + dx} cy="9.5" r="1" fill="currentColor" stroke="none" />
    <circle cx={10 + dx} cy="9.5" r="1" fill="currentColor" stroke="none" />
  </>
)
const BLINK = <path d="M5 9.5H7M9 9.5H11" />

export const FRAMES = [
  head(eyes(0)),
  head(eyes(-1.3), 0.35),
  head(eyes(-1.3)),
  head(eyes(0), 0.35),
  head(eyes(1.3)),
  head(eyes(1.3), 0.35),
  head(BLINK),
  head(eyes(0), 0.35),
]

const REDUCED = "(prefers-reduced-motion: reduce)"

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(REDUCED)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

export function ThinkingSpinner({ className, label = "Assistant is responding" }: { className?: string; label?: string }) {
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(REDUCED).matches, () => false)
  const [frame, setFrame] = useState(0)

  useEffect(() => {
    if (reduced) return
    const id = setInterval(() => setFrame((f) => (f + 1) % FRAMES.length), 180)
    return () => clearInterval(id)
  }, [reduced])

  return (
    <span role="status" aria-label={label} className={cn("inline-flex size-4 items-center justify-center text-primary", className)}>
      <span aria-hidden className="contents">
        {FRAMES[reduced ? 0 : frame]}
      </span>
    </span>
  )
}
