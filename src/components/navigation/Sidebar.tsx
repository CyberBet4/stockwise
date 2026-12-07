import React from 'react'
import {
  ArrowLeftRight,
  BarChart3,
  BrainCircuit,
  ClipboardList,
  Database,
  LayoutDashboard,
  LogOut,
  Package,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  UserCircle,
  Users,
  Warehouse,
} from '../ui/icons'
import { cn } from '../../lib/utils'
import type { AdminModule } from '../../types'

const overviewItems = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Inventory', icon: Package },
  { label: 'Requisition', icon: ClipboardList },
  { label: 'Transfers', icon: ArrowLeftRight },
  { label: 'Forecasting', icon: TrendingUp },
  { label: 'Report', icon: BarChart3 },
  { label: 'Profile', icon: UserCircle },
]

const adminItems: { label: AdminModule; icon: React.ElementType }[] = [
  { label: 'Master Data Management', icon: Database },
  { label: 'User Management', icon: Users },
  { label: 'Warehouse & Quality Management', icon: Warehouse },
  { label: 'Inventory Intelligence & Action Management', icon: BrainCircuit },
  { label: 'Integration & Offline Sync Management', icon: RefreshCw },
]

interface SidebarProps {
  activeModule: string
  onNavigate: (label: string) => void
}

export function Sidebar({ activeModule, onNavigate }: SidebarProps) {
  return (
    <aside className="relative z-20 flex h-full w-[235px] shrink-0 flex-col overflow-hidden bg-[#0D0D0D]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -right-[190px] top-[120px] h-[420px] w-[420px] rounded-full border border-white/[0.035]" />
        <div className="absolute -right-[160px] top-[150px] h-[360px] w-[360px] rounded-full border border-white/[0.03]" />
        <div className="absolute -bottom-[210px] -left-[120px] h-[420px] w-[420px] rounded-full border border-[#1D3A28]/70" />
        <div className="absolute -bottom-[170px] -left-[80px] h-[340px] w-[340px] rounded-full border border-[#1D3A28]/50" />
        <div className="absolute inset-x-0 bottom-0 h-[360px] bg-[radial-gradient(120%_80%_at_0%_100%,rgba(22,101,52,0.14)_0%,rgba(13,13,13,0)_62%)]" />
      </div>

      <div className="relative flex h-16 shrink-0 items-center gap-2.5 border-b border-white/[0.08] px-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
          <span className="text-[15px] font-semibold text-[#145C2F]">S</span>
        </div>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold leading-[1.35] text-white">Thesigner Inc</p>
          <p className="truncate text-[10px] font-medium leading-[1.3] text-white/45">
            System Administrator
          </p>
        </div>
      </div>

      <div className="sw-scroll-dark relative min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-4">
        <SectionLabel>Overview</SectionLabel>
        <nav className="mt-1 flex flex-col gap-1" aria-label="Overview navigation">
          {overviewItems.map((item) => (
            <NavItem
              key={item.label}
              label={item.label}
              icon={item.icon}
              active={activeModule === item.label}
              onClick={() => onNavigate(item.label)}
            />
          ))}
        </nav>

        <div className="mt-5 border-t border-white/[0.07] pt-4">
          <div className="flex items-center gap-2 px-1">
            <SectionLabel>Admin</SectionLabel>
            <span className="rounded-[4px] bg-[#173A25] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.04em] text-[#9FD3B5]">
              Workspace
            </span>
          </div>
          <nav className="mt-1 flex flex-col gap-1" aria-label="Admin navigation">
            {adminItems.map((item) => (
              <NavItem
                key={item.label}
                label={item.label}
                icon={item.icon}
                active={activeModule === item.label}
                onClick={() => onNavigate(item.label)}
              />
            ))}
          </nav>
        </div>
      </div>

      <div className="relative h-[61px] shrink-0 border-t border-white/[0.08] p-3">
        <button
          type="button"
          onClick={() => onNavigate('Sign Out')}
          className="flex h-9 w-full items-center gap-3 rounded-[10px] px-2.5 text-[13px] font-medium text-[#A3A3A3] transition-colors hover:bg-white/[0.06] hover:text-white"
        >
          <LogOut size={16} strokeWidth={1.8} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6F6F6F]">
      {children}
    </p>
  )
}

function NavItem({
  label,
  icon: Icon,
  active,
  onClick,
}: {
  label: string
  icon: React.ElementType
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className={cn(
        'flex h-9 w-full items-center gap-3 rounded-[10px] px-2.5 text-left text-[13px] font-medium transition-colors',
        active
          ? 'bg-[#E8F0EB] text-[#145C2F]'
          : 'text-[#A3A3A3] hover:bg-white/[0.06] hover:text-white',
      )}
    >
      <Icon
        size={16}
        strokeWidth={1.8}
        className={cn('shrink-0', active ? 'text-[#166534]' : 'text-[#8A8A8A]')}
      />
      <span className="min-w-0 flex-1 truncate leading-[1.3]">{label}</span>
      {active ? <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#166534]" /> : null}
    </button>
  )
}
