import React, { useEffect, useRef, useState } from 'react'
import {
  Bell,
  Building2,
  Check,
  ChevronDown,
  CircleAlert,
  MapPin,
  Search,
  ShieldAlert,
  UserPlus,
} from '../ui/icons'
import { cn } from '../../lib/utils'
import { FACILITIES } from '../../data/seed'
import type { User } from '../../types'

interface TopHeaderProps {
  location: string
  onLocationChange: (location: string) => void
  onSearch: (query: string) => void
  onOpenActivityLogs: () => void
  users: User[]
}

export function TopHeader({
  location,
  onLocationChange,
  onSearch,
  onOpenActivityLogs,
  users,
}: TopHeaderProps) {
  const [openMenu, setOpenMenu] = useState<'location' | 'notifications' | null>(null)
  const [term, setTerm] = useState('')
  const headerRef = useRef<HTMLDivElement>(null)
  const pendingUsers = users.filter((user) => user.status === 'Pending Invitation')
  const pendingCount = pendingUsers.length
  const unassignedCount = users.filter((user) => !user.primaryFacility).length
  const pendingPreview = `${pendingUsers
    .slice(0, 2)
    .map((user) => `${user.firstName} ${user.lastName}`)
    .join(', ')}${pendingCount > 2 ? ` and ${pendingCount - 2} other${pendingCount - 2 === 1 ? '' : 's'}` : ''}`

  useEffect(() => {
    if (!openMenu) return
    const onPointerDown = (event: MouseEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpenMenu(null)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [openMenu])

  return (
    <header
      ref={headerRef}
      className="relative z-30 flex h-16 shrink-0 items-center justify-between gap-6 border-b border-[#EEEFF2] bg-white px-4"
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'location' ? null : 'location')}
            aria-haspopup="menu"
            aria-expanded={openMenu === 'location'}
            className="flex h-[39px] items-center gap-2.5 rounded-[12px] border border-[#ECECF0] bg-white px-3 text-left shadow-btn transition-colors hover:border-[#DCDCE3]"
          >
            <MapPin size={18} strokeWidth={1.7} className="text-[#686868]" />
            <span className="max-w-[190px] truncate text-[14px] font-medium text-[#686868]">
              {location}
            </span>
            <ChevronDown size={16} className="text-[#989898]" />
          </button>

          {openMenu === 'location' ? (
            <div className="animate-dialog absolute left-0 top-[46px] w-[300px] overflow-hidden rounded-[12px] border border-[#D3DCE8] bg-white shadow-menu">
              <div className="border-b border-[#EFEFF3] bg-[#FBFBFB] px-3 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
                  Viewing location
                </p>
              </div>
              <div className="p-1">
                {FACILITIES.map((facility) => (
                  <button
                    key={facility.id}
                    type="button"
                    onClick={() => {
                      onLocationChange(facility.name)
                      setOpenMenu(null)
                    }}
                    className="flex w-full items-start gap-2.5 rounded-[8px] px-2.5 py-2 text-left hover:bg-[#F5F5F5]"
                  >
                    <Building2 size={15} className="mt-0.5 shrink-0 text-[#686868]" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-medium text-[#1E1E1E]">
                        {facility.name}
                      </span>
                      <span className="block truncate text-[10.5px] text-[#989898]">
                        {facility.type} · {facility.location}
                      </span>
                    </span>
                    {location === facility.name ? (
                      <Check size={14} className="mt-0.5 shrink-0 text-[#166534]" />
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="inline-flex h-[30px] items-center gap-1 rounded-[6px] bg-[#E8F0EB] pl-2 pr-1.5">
          <span className="text-[13px] font-medium text-[#166534]">FCT SMOH</span>
          <ChevronDown size={15} className="text-[#166534]" />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            const query = term.trim()
            if (query) onSearch(query)
          }}
          className="relative"
        >
          <Search
            size={16}
            strokeWidth={1.8}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#B9B9B9]"
          />
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            aria-label="Search all users"
            placeholder="Search users by name or email"
            className="h-[38px] w-[265px] rounded-[14px] border border-[#E5E7EB] bg-white pl-9 pr-3 text-[12px] font-medium text-[#1E1E1E] shadow-input placeholder:text-[#B9B9B9] focus:border-[#097031] focus:outline-none focus:ring-2 focus:ring-[#086B2E]/12"
          />
        </form>

        <div className="relative">
          <button
            type="button"
            onClick={() =>
              setOpenMenu(openMenu === 'notifications' ? null : 'notifications')
            }
            aria-haspopup="menu"
            aria-expanded={openMenu === 'notifications'}
            className="relative flex h-[39px] items-center gap-2 rounded-[12px] border border-[#ECECF0] bg-white px-3 text-[14px] font-medium text-[#686868] shadow-btn transition-colors hover:border-[#DCDCE3]"
          >
            <Bell size={18} strokeWidth={1.7} />
            <span>Notification</span>
            {pendingCount > 0 ? (
              <span className="absolute right-2.5 top-2 h-[7px] w-[7px] rounded-full border-2 border-white bg-[#DC2626]" />
            ) : null}
          </button>

          {openMenu === 'notifications' ? (
            <div className="animate-dialog absolute right-0 top-[46px] w-[340px] overflow-hidden rounded-[12px] border border-[#D3DCE8] bg-white shadow-menu">
              <div className="flex items-center justify-between border-b border-[#EFEFF3] bg-[#FBFBFB] px-3.5 py-2.5">
                <p className="text-[12px] font-semibold text-[#1E1E1E]">Notifications</p>
                <span className="rounded-[100px] bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-semibold text-[#008236]">
                  {pendingCount} pending
                </span>
              </div>
              <div>
                <NotificationRow
                  icon={<UserPlus size={15} />}
                  tone="brand"
                  title={`${pendingCount} invitations awaiting acceptance`}
                  detail={pendingPreview || 'No pending invitations'}
                />
                <NotificationRow
                  icon={<ShieldAlert size={15} />}
                  tone="danger"
                  title="Failed sign-in attempt detected"
                  detail="Unknown user · 2 of 5 attempts · Today, 09:18"
                />
                <NotificationRow
                  icon={<CircleAlert size={15} />}
                  tone="warning"
                  title={`${unassignedCount} ${unassignedCount === 1 ? 'user has' : 'users have'} no facility assignment`}
                  detail="Review facility access to restore access"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  onOpenActivityLogs()
                  setOpenMenu(null)
                }}
                className="flex w-full items-center justify-center border-t border-[#EFEFF3] px-3 py-2.5 text-[11.5px] font-semibold text-[#166534] hover:bg-[#FAFCFA]"
              >
                View activity logs
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}

function NotificationRow({
  icon,
  title,
  detail,
  tone,
}: {
  icon: React.ReactNode
  title: string
  detail: string
  tone: 'brand' | 'danger' | 'warning'
}) {
  return (
    <div className="flex gap-2.5 border-b border-[#F1F1F4] px-3.5 py-2.5 last:border-b-0">
      <span
        className={cn(
          'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
          tone === 'brand' && 'bg-[#E8F0EB] text-[#166534]',
          tone === 'danger' && 'bg-[#FEE2E2] text-[#B91C1C]',
          tone === 'warning' && 'bg-[#FEF3C7] text-[#A16207]',
        )}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11.5px] font-medium leading-[1.4] text-[#1E1E1E]">{title}</p>
        <p className="mt-0.5 text-[10.5px] leading-[1.4] text-[#989898]">{detail}</p>
      </div>
    </div>
  )
}
