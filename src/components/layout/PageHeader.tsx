import React from 'react'
import { ChevronRight } from '../ui/icons'
import { cn } from '../../lib/utils'

interface PageHeaderProps {
  title: string
  description: string
  breadcrumb?: string[]
  actions?: React.ReactNode
  children?: React.ReactNode
  className?: string
}

export function PageHeader({
  title,
  description,
  breadcrumb = ['Admin'],
  actions,
  children,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0">
          {breadcrumb.length ? (
            <nav aria-label="Breadcrumb" className="mb-2 flex flex-wrap items-center gap-1.5">
              {breadcrumb.map((item, index) => {
                const last = index === breadcrumb.length - 1
                return (
                  <React.Fragment key={item}>
                    <span
                      className={cn(
                        'text-[12px]',
                        last ? 'font-semibold text-[#166534]' : 'font-medium text-[#686868]',
                      )}
                    >
                      {item}
                    </span>
                    {!last ? (
                      <ChevronRight size={12} strokeWidth={1.8} className="text-[#B9B9B9]" />
                    ) : null}
                  </React.Fragment>
                )
              })}
            </nav>
          ) : null}
          <h1 className="text-[19px] font-semibold leading-[1.25] tracking-[-0.01em] text-[#0F172A]">
            {title}
          </h1>
          <p className="mt-1 max-w-[700px] text-[13px] leading-[1.5] text-[#475569]">
            {description}
          </p>
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2 pt-5">{actions}</div> : null}
      </div>
      {children}
    </div>
  )
}

interface SummaryCardProps {
  label: string
  value: string | number
  caption?: string
  accent?: 'default' | 'success' | 'warning' | 'danger'
}

export function SummaryCard({ label, value, caption, accent = 'default' }: SummaryCardProps) {
  const valueColor =
    accent === 'success'
      ? 'text-[#166534]'
      : accent === 'warning'
        ? 'text-[#A16207]'
        : accent === 'danger'
          ? 'text-[#B91C1C]'
          : 'text-[#1E1E1E]'

  return (
    <div className="flex min-w-0 flex-col rounded-[16px] border border-[#EEEFF2] bg-white px-4 py-3.5">
      <p className="text-[12px] font-medium leading-[1.3] text-[#686868]">{label}</p>
      <p className={cn('mt-1.5 text-[22px] font-semibold leading-none tracking-[-0.01em]', valueColor)}>
        {value}
      </p>
      {caption ? <p className="mt-1.5 text-[11px] leading-[1.4] text-[#989898]">{caption}</p> : null}
    </div>
  )
}
