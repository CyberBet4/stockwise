import React from 'react'
import { cn } from '../../lib/utils'

export function SectionCard({
  title,
  description,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title: string
  description?: string
  actions?: React.ReactNode
  children: React.ReactNode
  className?: string
  bodyClassName?: string
}) {
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col overflow-hidden rounded-[16px] border border-[#EEEFF2] bg-white',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#EFEFF3] px-4 py-3.5">
        <div className="min-w-0">
          <h2 className="text-[14px] font-semibold text-[#1E1E1E]">{title}</h2>
          {description ? (
            <p className="mt-0.5 text-[11.5px] leading-[1.45] text-[#686868]">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>
      <div className={cn('min-w-0 flex-1', bodyClassName)}>{children}</div>
    </section>
  )
}

export function DetailGrid({
  items,
  columns = 2,
}: {
  items: { label: string; value: React.ReactNode }[]
  columns?: 2 | 3
}) {
  return (
    <dl
      className={cn(
        'grid gap-x-5 gap-y-3 rounded-[12px] border border-[#EEEFF2] p-3.5',
        columns === 3 ? 'grid-cols-3' : 'grid-cols-2',
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#989898]">
            {item.label}
          </dt>
          <dd className="mt-1 truncate text-[12px] font-semibold text-[#1E1E1E]">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function SettingCard({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-[16px] border border-[#EEEFF2] bg-white">
      <div className="flex items-start gap-3 border-b border-[#EFEFF3] px-4 py-3.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#E8F0EB] text-[#166534]">
          {icon}
        </span>
        <div>
          <h2 className="text-[14px] font-semibold text-[#1E1E1E]">{title}</h2>
          <p className="mt-0.5 text-[11.5px] leading-[1.45] text-[#686868]">{description}</p>
        </div>
      </div>
      <div className="divide-y divide-[#EFEFF3]">{children}</div>
    </section>
  )
}

export function SettingRow({
  label,
  description,
  control,
}: {
  label: string
  description: string
  control: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-5 px-4 py-3">
      <div className="min-w-0">
        <p className="text-[12.5px] font-medium leading-[1.4] text-[#1E1E1E]">{label}</p>
        <p className="mt-0.5 text-[10.5px] leading-[1.45] text-[#686868]">{description}</p>
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center px-6 py-10 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#E8F0EB] text-[#166534]">
        {icon}
      </span>
      <h3 className="mt-3 text-[14px] font-semibold text-[#1E1E1E]">{title}</h3>
      <p className="mt-1 max-w-[360px] text-[12px] leading-[1.55] text-[#686868]">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
