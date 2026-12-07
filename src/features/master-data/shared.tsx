import React from 'react'
import { AlertTriangle, Info } from '../../components/ui/icons'
import { cn } from '../../lib/utils'

export function FormSection({
  title,
  caption,
  children,
}: {
  title: string
  caption?: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3 border-b border-[#EFEFF3] pb-2">
        <h3 className="font-label text-[11px] font-semibold uppercase tracking-[0.06em] text-[#4B4B4B]">
          {title}
        </h3>
        {caption ? (
          <span className="text-[10.5px] font-medium text-[#989898]">{caption}</span>
        ) : null}
      </div>
      {children}
    </section>
  )
}

export function RecordHeader({
  icon,
  title,
  subtitle,
  badges,
}: {
  icon: React.ReactNode
  title: string
  subtitle?: string
  badges?: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3.5 rounded-[12px] border border-[#E5E7EB] bg-[#FBFBFB] p-3.5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#E8F0EB] text-[#166534]">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[17px] font-semibold leading-[1.3] text-[#1E1E1E]">
          {title}
        </h3>
        {subtitle ? (
          <p className="mt-0.5 truncate text-[11.5px] font-medium text-[#686868]">{subtitle}</p>
        ) : null}
        {badges ? <div className="mt-2 flex flex-wrap items-center gap-1.5">{badges}</div> : null}
      </div>
    </div>
  )
}

export function InfoTile({
  label,
  value,
  icon,
}: {
  label: string
  value: React.ReactNode
  icon?: React.ReactNode
}) {
  return (
    <div className="min-w-0 rounded-[10px] border border-[#EEEFF2] bg-white px-3 py-2.5">
      <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.04em] text-[#989898]">
        {icon}
        {label}
      </p>
      <div className="mt-1 truncate text-[12.5px] font-semibold text-[#1E1E1E]">{value}</div>
    </div>
  )
}

export function DetailList({ children }: { children: React.ReactNode }) {
  return (
    <dl className="overflow-hidden rounded-[12px] border border-[#EEEFF2]">{children}</dl>
  )
}

export function DetailRow({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="grid grid-cols-[150px_1fr] gap-3 border-b border-[#EFEFF3] px-3 py-2.5 last:border-b-0">
      <dt className="text-[11px] font-medium leading-[1.5] text-[#989898]">{label}</dt>
      <dd className="min-w-0 text-[12px] font-medium leading-[1.5] text-[#1E1E1E]">{value}</dd>
    </div>
  )
}

export function NoticeBanner({
  tone = 'warning',
  title,
  children,
}: {
  tone?: 'warning' | 'danger' | 'info'
  title: string
  children?: React.ReactNode
}) {
  const styles = {
    warning: 'border-[#FDE68A] bg-[#FFFBEB] text-[#A16207]',
    danger: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
    info: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
  } as const

  return (
    <div className={cn('flex items-start gap-2.5 rounded-[12px] border p-3', styles[tone])}>
      <span className="mt-0.5 shrink-0">
        {tone === 'info' ? <Info size={15} /> : <AlertTriangle size={15} />}
      </span>
      <div className="min-w-0">
        <p className="text-[12px] font-semibold leading-[1.4]">{title}</p>
        {children ? (
          <div className="mt-0.5 text-[11px] font-medium leading-[1.5] opacity-90">
            {children}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export function LinkedRecordList({
  items,
  empty,
}: {
  items: { id: string; primary: string; secondary?: string }[]
  empty: string
}) {
  if (!items.length) {
    return <p className="px-3 py-5 text-center text-[11.5px] text-[#989898]">{empty}</p>
  }
  return (
    <div className="overflow-hidden rounded-[12px] border border-[#EEEFF2]">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between gap-3 border-b border-[#EFEFF3] px-3 py-2 last:border-b-0"
        >
          <span className="min-w-0 truncate text-[11.5px] font-medium text-[#1E1E1E]">
            {item.primary}
          </span>
          {item.secondary ? (
            <span className="shrink-0 text-[10.5px] text-[#989898]">{item.secondary}</span>
          ) : null}
        </div>
      ))}
    </div>
  )
}
