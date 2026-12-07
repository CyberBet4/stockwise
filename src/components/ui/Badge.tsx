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

const statusTones: Record<string, Tone> = {
  Active: 'success',
  Success: 'success',
  Successful: 'success',
  Synced: 'success',
  Resolved: 'success',
  'Pending Invitation': 'warning',
  Pending: 'warning',
  Warning: 'warning',
  'Under Review': 'warning',
  Connecting: 'warning',
  Suspended: 'danger',
  Failed: 'danger',
  'Sync Error': 'danger',
  Conflict: 'danger',
  Open: 'danger',
  Inactive: 'neutral',
  Offline: 'neutral',
  Revoked: 'neutral',
  'In Progress': 'info',
  Syncing: 'info',
  Retrying: 'info',
  Critical: 'danger',
  Expired: 'danger',
  Urgent: 'danger',
  'At Risk': 'danger',
  High: 'warning',
  'Due Soon': 'warning',
  'Near Expiry': 'warning',
  Medium: 'info',
  Planned: 'info',
  Low: 'success',
  Sufficient: 'success',
  Safe: 'success',
}

export function StatusBadge({ status }: { status: string }) {
  const tone: Tone = statusTones[status] ?? 'muted'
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
