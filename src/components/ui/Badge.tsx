import React from 'react'
import { ShieldCheck } from './icons'
import { cn } from '../../lib/utils'

type Tone =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral'
  | 'muted'
  | 'brand'

const tones: Record<Tone, string> = {
  success: 'bg-[#DCFCE7] text-[#008236]',
  warning: 'bg-[#FEF3C7] text-[#A16207]',
  danger: 'bg-[#FEE2E2] text-[#B91C1C]',
  info: 'bg-[#DBEAFE] text-[#1D4ED8]',
  neutral: 'bg-[#F3F4F6] text-[#4B5563]',
  muted: 'bg-[#F5F5F5] text-[#686868]',
  brand: 'bg-[#E8F0EB] text-[#145C2F]',
}

interface BadgeProps {
  tone?: Tone
  children: React.ReactNode
  variant?: 'pill' | 'tag'
  icon?: React.ReactNode
  className?: string
}

export function Badge({
  tone = 'neutral',
  children,
  variant = 'pill',
  icon,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap font-medium',
        tones[tone],
        variant === 'pill'
          ? 'h-[22px] rounded-[100px] px-[10px] py-[3px] text-[12px] leading-none'
          : 'rounded-[6px] px-2 py-1 text-[11px] leading-none',
        Boolean(icon) && 'gap-1.5',
        className,
      )}
    >
      {icon}
      {children}
    </span>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const tone: Tone =
    status === 'Active' || status === 'Success'
      ? 'success'
      : status === 'Pending Invitation' || status === 'Warning'
        ? 'warning'
        : status === 'Suspended' || status === 'Failed'
          ? 'danger'
          : status === 'Inactive'
            ? 'neutral'
            : 'muted'
  return <Badge tone={tone}>{status}</Badge>
}

export function RoleTypeBadge({ type }: { type: string }) {
  return (
    <Badge
      tone={type === 'System Role' ? 'brand' : 'neutral'}
      variant="tag"
      icon={
        type === 'System Role' ? (
          <ShieldCheck size={11} />
        ) : undefined
      }
    >
      {type}
    </Badge>
  )
}
