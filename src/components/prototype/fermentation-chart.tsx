"use client"

import { useState } from "react"
import { ActivityIcon, AlertTriangleIcon, SparklesIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  BATCH_EVENTS,
  LAB_SAMPLES,
  TELEMETRY_SERIES,
  type TelemetryPoint,
} from "./bioferm-prototype-data"

interface FermentationChartProps {
  alignmentMode: "EFT" | "DTW"
  onAlignmentModeChange: (mode: "EFT" | "DTW") => void
  showOodBatch: boolean
  onToggleOodBatch: () => void
  compact?: boolean
  onInspectPoint?: (point: TelemetryPoint) => void
}

export function FermentationChart({
  alignmentMode,
  onAlignmentModeChange,
  showOodBatch,
  onToggleOodBatch,
  compact = false,
  onInspectPoint,
}: FermentationChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number>(8) // Default EFT 26h alert point
  const [showEnvelope, setShowEnvelope] = useState(true)
  const [metric, setMetric] = useState<"do" | "ph" | "t2">("do")

  const width = 680
  const height = compact ? 205 : 260
  const padL = 44
  const padR = 18
  const padT = 18
  const padB = 30
  const plotW = width - padL - padR
  const plotH = height - padT - padB

  const xScale = (eft: number) => padL + (eft / 36) * plotW

  const yDomain =
    metric === "do"
      ? { min: 0, max: 105, unit: "% air sat", label: "Dissolved Oxygen (DO)" }
      : metric === "ph"
      ? { min: 6.1, max: 7.2, unit: "pH", label: "pH (Canonical)" }
      : { min: 0, max: 24, unit: "T²", label: "MPCA Hotelling's T² (OOD Gate)" }

  const yScale = (v: number) =>
    padT + plotH - ((v - yDomain.min) / (yDomain.max - yDomain.min)) * plotH

  const valueOf = (p: TelemetryPoint, series: "main" | "ood") => {
    if (metric === "do") return series === "main" ? p.doPct : p.oodDoPct
    if (metric === "ph") return series === "main" ? p.ph : p.oodPh
    return series === "main" ? p.t2 : p.oodT2
  }

  const linePath = (series: "main" | "ood") =>
    TELEMETRY_SERIES.map((p, i) => {
      const eft = alignmentMode === "DTW" && series === "ood" ? Math.min(36, p.eft * 1.04) : p.eft
      return `${i === 0 ? "M" : "L"} ${xScale(eft).toFixed(1)} ${yScale(valueOf(p, series)).toFixed(1)}`
    }).join(" ")

  const envelopePath = () => {
    if (metric === "t2") return ""
    const top = TELEMETRY_SERIES.map((p) => {
      const v = metric === "do" ? p.goldenDoMax : p.goldenPhMax
      return `${xScale(p.eft).toFixed(1)},${yScale(v).toFixed(1)}`
    })
    const bottom = [...TELEMETRY_SERIES].reverse().map((p) => {
      const v = metric === "do" ? p.goldenDoMin : p.goldenPhMin
      return `${xScale(p.eft).toFixed(1)},${yScale(v).toFixed(1)}`
    })
    return `M ${top.join(" L ")} L ${bottom.join(" L ")} Z`
  }

  const activePoint = TELEMETRY_SERIES[hoveredIdx] ?? TELEMETRY_SERIES[8]

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ["do", "DO (% air sat)"],
              ["ph", "pH"],
              ["t2", "MPCA T² (OOD)"],
            ] as const
          ).map(([key, label]) => (
            <Button
              key={key}
              size="xs"
              variant={metric === key ? "default" : "outline"}
              onClick={() => setMetric(key)}
            >
              {label}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex rounded-md border bg-muted/40 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => onAlignmentModeChange("EFT")}
              className={`rounded px-2 py-0.5 font-mono transition ${
                alignmentMode === "EFT" ? "bg-background font-medium shadow-xs" : "text-muted-foreground"
              }`}
            >
              EFT (giờ)
            </button>
            <button
              type="button"
              onClick={() => onAlignmentModeChange("DTW")}
              className={`rounded px-2 py-0.5 font-mono transition ${
                alignmentMode === "DTW" ? "bg-background font-medium shadow-xs" : "text-muted-foreground"
              }`}
            >
              DTW Align
            </button>
          </div>

          {metric !== "t2" && (
            <Button
              size="xs"
              variant={showEnvelope ? "secondary" : "outline"}
              onClick={() => setShowEnvelope((s) => !s)}
            >
              Golden Envelope
            </Button>
          )}
          <Button
            size="xs"
            variant={showOodBatch ? "destructive" : "outline"}
            onClick={onToggleOodBatch}
          >
            <AlertTriangleIcon className="size-3" />
            B-2026-044 (OOD)
          </Button>
        </div>
      </div>

      <div className="relative rounded-lg border bg-card/70 p-2">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full select-none overflow-visible">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            const y = padT + frac * plotH
            const val = yDomain.max - frac * (yDomain.max - yDomain.min)
            return (
              <g key={frac}>
                <line
                  x1={padL}
                  x2={width - padR}
                  y1={y}
                  y2={y}
                  className="stroke-border"
                  strokeDasharray="3 3"
                  strokeWidth={1}
                />
                <text
                  x={padL - 6}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-muted-foreground font-mono text-[10px]"
                >
                  {metric === "ph" ? val.toFixed(2) : Math.round(val)}
                </text>
              </g>
            )
          })}

          {/* X-axis ticks (EFT) */}
          {[0, 6, 12, 18, 24, 30, 36].map((h) => (
            <text
              key={h}
              x={xScale(h)}
              y={height - 8}
              textAnchor="middle"
              className="fill-muted-foreground font-mono text-[10px]"
            >
              {h}h
            </text>
          ))}

          {/* Golden Batch Envelope corridor */}
          {showEnvelope && metric !== "t2" && (
            <path d={envelopePath()} className="fill-primary/15 stroke-primary/35" strokeWidth={1} />
          )}

          {/* OOD T² 0.99 threshold line */}
          {metric === "t2" && (
            <g>
              <line
                x1={padL}
                x2={width - padR}
                y1={yScale(12.6)}
                y2={yScale(12.6)}
                className="stroke-destructive"
                strokeDasharray="5 3"
                strokeWidth={1.5}
              />
              <text
                x={width - padR - 4}
                y={yScale(12.6) - 5}
                textAnchor="end"
                className="fill-destructive font-mono text-[10px] font-medium"
              >
                Ngưỡng OOD T²₀.₉₉ = 12.6 (Khóa dự báo điểm)
              </text>
            </g>
          )}

          {/* Batch Event vertical markers */}
          {BATCH_EVENTS.map((ev) => (
            <g key={ev.eft}>
              <line
                x1={xScale(ev.eft)}
                x2={xScale(ev.eft)}
                y1={padT}
                y2={height - padB}
                className={ev.type === "alert" ? "stroke-amber-500/70" : "stroke-muted-foreground/30"}
                strokeDasharray="2 3"
              />
              <circle
                cx={xScale(ev.eft)}
                cy={padT + 4}
                r={3.5}
                className={ev.type === "alert" ? "fill-amber-500" : "fill-muted-foreground/60"}
              />
            </g>
          ))}

          {/* OOD comparison curve */}
          {showOodBatch && (
            <path
              d={linePath("ood")}
              fill="none"
              className="stroke-destructive"
              strokeWidth={2}
              strokeDasharray="5 3"
            />
          )}

          {/* Active Batch B-2026-041 curve */}
          <path d={linePath("main")} fill="none" className="stroke-primary" strokeWidth={2.5} />

          {/* Interactive hover points */}
          {TELEMETRY_SERIES.map((p, idx) => {
            const cx = xScale(p.eft)
            const cy = yScale(valueOf(p, "main"))
            const isActive = idx === hoveredIdx
            return (
              <g
                key={p.eft}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onClick={() => {
                  setHoveredIdx(idx)
                  onInspectPoint?.(p)
                }}
              >
                <rect x={cx - 16} y={padT} width={32} height={plotH} fill="transparent" />
                {isActive && (
                  <line
                    x1={cx}
                    x2={cx}
                    y1={padT}
                    y2={height - padB}
                    className="stroke-foreground/30"
                    strokeWidth={1}
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? 5 : 3}
                  className={isActive ? "fill-primary stroke-background" : "fill-primary/80"}
                  strokeWidth={isActive ? 2 : 0}
                />
              </g>
            )
          })}
        </svg>

        {/* Synchronized crosshair readout */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/40 px-2.5 py-1.5 text-xs">
          <div className="flex flex-wrap items-center gap-3 font-mono">
            <span className="font-semibold text-foreground">
              EFT {activePoint.eft.toFixed(1)}h
            </span>
            <span className="text-primary">
              DO: {activePoint.doPct}% <span className="text-muted-foreground">(Golden {activePoint.goldenDoMin}–{activePoint.goldenDoMax}%)</span>
            </span>
            <span>pH: {activePoint.ph.toFixed(2)}</span>
            <span>RPM: {activePoint.rpm}</span>
            <span>Feed: {activePoint.feedMlH} mL/h</span>
            {showOodBatch && (
              <span className="text-destructive">
                B-044 OOD: DO {activePoint.oodDoPct}% · T² {activePoint.oodT2}
              </span>
            )}
          </div>
          {onInspectPoint && (
            <Button
              size="xs"
              variant="ghost"
              className="h-6 text-primary"
              onClick={() => onInspectPoint(activePoint)}
            >
              <SparklesIcon className="size-3" />
              Hỏi AI tại EFT {activePoint.eft}h
            </Button>
          )}
        </div>
      </div>

      {/* Offline Lab Samples alignment strip */}
      {!compact && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-medium text-muted-foreground">
            <ActivityIcon className="size-3.5" />
            Lab Samples (Query-time EFT align · ADR-0001):
          </span>
          {LAB_SAMPLES.map((s) => (
            <Badge key={s.eft} variant="outline" className="font-mono text-[11px]">
              {s.eft}h · OD {s.od600} · {s.canonicalUnit}{" "}
              <span className="text-muted-foreground">({s.rawUnit})</span>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
