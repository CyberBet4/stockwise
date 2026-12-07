import React from 'react'
import { Sidebar } from '../navigation/Sidebar'
import { TopHeader } from '../navigation/TopHeader'
import type { User } from '../../types'

interface AppShellProps {
  children: React.ReactNode
  activeModule: string
  onNavigate: (label: string) => void
  location: string
  onLocationChange: (location: string) => void
  onSearch: (query: string) => void
  onOpenActivityLogs: () => void
  users: User[]
}

export function AppShell({
  children,
  activeModule,
  onNavigate,
  location,
  onLocationChange,
  onSearch,
  onOpenActivityLogs,
  users,
}: AppShellProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-[#0D0D0D]">
      <Sidebar activeModule={activeModule} onNavigate={onNavigate} />
      <div className="flex min-w-0 flex-1 flex-col p-2 pl-0">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px] bg-[#FAFCFA]">
          <TopHeader
            location={location}
            onLocationChange={onLocationChange}
            onSearch={onSearch}
            onOpenActivityLogs={onOpenActivityLogs}
            users={users}
          />
          <main className="sw-scroll min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-[1320px] px-4 py-4">{children}</div>
          </main>
        </div>
      </div>
    </div>
  )
}
