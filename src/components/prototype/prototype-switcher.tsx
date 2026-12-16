"use client"

import { useCallback, useEffect } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

export interface PrototypeVariantMeta {
  key: string
  name: string
}

export function PrototypeSwitcher({
  variants,
  current,
}: {
  variants: PrototypeVariantMeta[]
  current: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const activeIdx = Math.max(
    0,
    variants.findIndex((v) => v.key === current)
  )
  const activeMeta = variants[activeIdx] ?? variants[0]

  const selectByIndex = useCallback(
    (nextIdx: number) => {
      const wrapped = (nextIdx + variants.length) % variants.length
      const nextKey = variants[wrapped].key
      const params = new URLSearchParams(searchParams.toString())
      params.set("variant", nextKey)
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    },
    [pathname, router, searchParams, variants]
  )

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault()
        selectByIndex(activeIdx - 1)
      } else if (e.key === "ArrowRight") {
        e.preventDefault()
        selectByIndex(activeIdx + 1)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [activeIdx, selectByIndex])

  if (process.env.NODE_ENV === "production") {
    return null
  }

  return (
    <div
      role="region"
      aria-label="Prototype variant switcher"
      className="fixed bottom-3 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-950/95 px-2 py-1 text-xs text-zinc-100 shadow-2xl ring-1 ring-white/10 backdrop-blur-md dark:border-zinc-300 dark:bg-zinc-100/95 dark:text-zinc-950"
    >
      <button
        type="button"
        onClick={() => selectByIndex(activeIdx - 1)}
        aria-label="Previous variant"
        className="flex size-7 items-center justify-center rounded-full transition hover:bg-white/15 dark:hover:bg-black/10"
      >
        <ChevronLeftIcon className="size-4" />
      </button>

      <div className="flex items-center gap-2 px-2">
        <span className="rounded bg-amber-400 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-950">
          PROTOTYPE
        </span>
        <span className="font-mono font-semibold whitespace-nowrap">
          {activeMeta.key} — {activeMeta.name}
        </span>
        <span className="hidden font-mono text-[10px] opacity-65 sm:inline">
          (← / →)
        </span>
      </div>

      <button
        type="button"
        onClick={() => selectByIndex(activeIdx + 1)}
        aria-label="Next variant"
        className="flex size-7 items-center justify-center rounded-full transition hover:bg-white/15 dark:hover:bg-black/10"
      >
        <ChevronRightIcon className="size-4" />
      </button>
    </div>
  )
}
