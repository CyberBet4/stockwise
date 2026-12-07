import React, { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/utils'

export type ChartTone = 'brand' | 'danger' | 'warning' | 'info' | 'neutral' | 'violet' | 'teal'

const TONE_COLORS: Record<ChartTone, string> = {
  brand: '#166534',
  danger: '#B91C1C',
  warning: '#D97706',
  info: '#1D4ED8',
  neutral: '#64748B',
  violet: '#7C3AED',
  teal: '#0F766E',
}

function useChartWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(640)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.width ?? 0
      if (next > 0) setWidth(next)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return { ref, width: Math.max(280, width) }
}

export interface ChartSeries {
  label: string
  values: Array<number | null>
  tone: ChartTone
  dashed?: boolean
  area?: boolean
}

function niceMax(values: number[]) {
  const max = Math.max(...values, 1)
  const magnitude = Math.pow(10, Math.floor(Math.log10(max)))
  const normalized = max / magnitude
  const step = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10
  return step * magnitude * 1.15
}

function tickLabels(labels: string[], maxTicks = 7) {
  if (labels.length <= maxTicks) return labels.map((label, index) => ({ label, index }))
  const step = (labels.length - 1) / (maxTicks - 1)
  return Array.from({ length: maxTicks }, (_, i) => {
    const index = Math.round(i * step)
    return { label: labels[index], index }
  })
}

export function LineChart({
  labels,
  series,
  height = 230,
  valueFormatter = (value: number) => value.toLocaleString('en-NG'),
  yTicks = 4,
  className,
}: {
  labels: string[]
  series: ChartSeries[]
  height?: number
  valueFormatter?: (value: number) => string
  yTicks?: number
  className?: string
}) {
  const { ref, width } = useChartWidth()
  const left = 12
  const right = 12
  const top = 14
  const bottom = 12
  const plotWidth = width - left - right
  const plotHeight = height - top - bottom
  const allValues = series.flatMap((entry) =>
    entry.values.filter((value): value is number => value !== null),
  )
  const max = niceMax(allValues)
  const count = Math.max(labels.length, 2)
  const xFor = (index: number) => left + (index / (count - 1)) * plotWidth
  const yFor = (value: number) => top + plotHeight - (value / max) * plotHeight

  return (
    <div ref={ref} className={cn('min-w-0', className)}>
      <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        {series.map((entry) => (
          <span
            key={entry.label}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#4B4B4B]"
          >
            <span
              className="inline-block h-[3px] w-4 rounded-full"
              style={{
                background: TONE_COLORS[entry.tone],
                opacity: entry.dashed ? 0.75 : 1,
              }}
            />
            {entry.label}
          </span>
        ))}
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label="Forecast chart"
      >
        {Array.from({ length: yTicks + 1 }, (_, index) => {
          const value = (max / yTicks) * index
          const y = yFor(value)
          return (
            <g key={index}>
              <line
                x1={left}
                x2={width - right}
                y1={y}
                y2={y}
                stroke="#EEF0F2"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
              <text
                x={left}
                y={y - 3}
                fontSize={9}
                fill="#989898"
                textAnchor="start"
              >
                {valueFormatter(value)}
              </text>
            </g>
          )
        })}

        {series.map((entry) => {
          const segments: Array<Array<{ x: number; y: number; index: number; value: number }>> = []
          let current: Array<{ x: number; y: number; index: number; value: number }> = []
          entry.values.forEach((value, index) => {
            if (value === null || Number.isNaN(value)) {
              if (current.length) segments.push(current)
              current = []
              return
            }
            current.push({ x: xFor(index), y: yFor(value), index, value })
          })
          if (current.length) segments.push(current)
          const color = TONE_COLORS[entry.tone]

          return (
            <g key={entry.label}>
              {entry.area
                ? segments.map((segment, index) => {
                    if (segment.length < 2) return null
                    const path = [
                      `M ${segment[0].x} ${top + plotHeight}`,
                      ...segment.map((point) => `L ${point.x} ${point.y}`),
                      `L ${segment[segment.length - 1].x} ${top + plotHeight}`,
                      'Z',
                    ].join(' ')
                    return (
                      <path
                        key={index}
                        d={path}
                        fill={color}
                        opacity={0.07}
                      />
                    )
                  })
                : null}
              {segments.map((segment, index) => (
                <polyline
                  key={index}
                  points={segment.map((point) => `${point.x},${point.y}`).join(' ')}
                  fill="none"
                  stroke={color}
                  strokeWidth={2.25}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={entry.dashed ? '6 5' : undefined}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              {entry.values.length <= 26
                ? segments.flatMap((segment) =>
                    segment.map((point) => (
                      <circle
                        key={`${entry.label}-${point.index}`}
                        cx={point.x}
                        cy={point.y}
                        r={2.4}
                        fill="#FFFFFF"
                        stroke={color}
                        strokeWidth={1.6}
                        vectorEffect="non-scaling-stroke"
                      >
                        <title>{`${labels[point.index]} · ${entry.label}: ${valueFormatter(
                          point.value,
                        )}`}</title>
                      </circle>
                    )),
                  )
                : null}
            </g>
          )
        })}
      </svg>
      <div className="mt-2 flex justify-between gap-2 text-[9.5px] font-medium text-[#989898]">
        {tickLabels(labels).map((tick) => (
          <span key={`${tick.index}-${tick.label}`} className="truncate">
            {tick.label}
          </span>
        ))}
      </div>
    </div>
  )
}

export function BarChart({
  labels,
  values,
  height = 200,
  tone = 'brand',
  valueFormatter = (value: number) => value.toLocaleString('en-NG'),
  showValues = true,
  className,
}: {
  labels: string[]
  values: number[]
  height?: number
  tone?: ChartTone
  valueFormatter?: (value: number) => string
  showValues?: boolean
  className?: string
}) {
  const { ref, width } = useChartWidth()
  const left = 12
  const right = 12
  const top = 18
  const bottom = 10
  const plotWidth = width - left - right
  const plotHeight = height - top - bottom
  const max = niceMax(values)
  const count = Math.max(values.length, 1)
  const slot = plotWidth / count
  const barWidth = Math.min(52, slot * 0.56)
  const color = TONE_COLORS[tone]

  return (
    <div ref={ref} className={cn('min-w-0', className)}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label="Forecast bar chart"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = top + plotHeight - ratio * plotHeight
          return (
            <line
              key={ratio}
              x1={left}
              x2={width - right}
              y1={y}
              y2={y}
              stroke="#EEF0F2"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          )
        })}
        {values.map((value, index) => {
          const barHeight = max === 0 ? 0 : (value / max) * plotHeight
          const x = left + slot * index + (slot - barWidth) / 2
          const y = top + plotHeight - barHeight
          return (
            <g key={`${labels[index]}-${index}`}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(barHeight, 1)}
                rx={5}
                fill={color}
                opacity={0.85}
              >
                <title>{`${labels[index]}: ${valueFormatter(value)}`}</title>
              </rect>
              {showValues && values.length <= 12 ? (
                <text
                  x={x + barWidth / 2}
                  y={Math.max(y - 5, 10)}
                  fontSize={9.5}
                  fontWeight={600}
                  fill="#4B4B4B"
                  textAnchor="middle"
                >
                  {valueFormatter(value)}
                </text>
              ) : null}
            </g>
          )
        })}
      </svg>
      <div className="mt-2 flex justify-between gap-2 text-[9.5px] font-medium text-[#989898]">
        {labels.map((label, index) => (
          <span key={`${label}-${index}`} className="truncate text-center" style={{ flex: 1 }}>
            {label}
          </span>
        ))}
      </div>
    </div>
  )
}

export function RiskBar({
  value,
  tone = 'brand',
  label,
}: {
  value: number
  tone?: ChartTone
  label?: string
}) {
  return (
    <div className="min-w-0">
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F1F1F4]">
        <div
          className="h-full rounded-full"
          style={{
            width: `${Math.max(0, Math.min(100, value))}%`,
            background: TONE_COLORS[tone],
          }}
        />
      </div>
      {label ? <p className="mt-1 text-[10px] text-[#989898]">{label}</p> : null}
    </div>
  )
}
