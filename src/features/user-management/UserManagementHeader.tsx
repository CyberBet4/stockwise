import React from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { SecondaryTabs } from '../../components/ui/SecondaryTabs'
import type { UserManagementTab } from '../../types'

export const USER_MANAGEMENT_TABS: UserManagementTab[] = [
  'Users',
  'Roles & Permissions',
  'Facility Access',
  'Activity Logs',
  'Security Policies',
]

interface UserManagementHeaderProps {
  tab: UserManagementTab
  onTabChange: (tab: UserManagementTab) => void
  title: string
  description: string
  actions?: React.ReactNode
}

export function UserManagementHeader({
  tab,
  onTabChange,
  title,
  description,
  actions,
}: UserManagementHeaderProps) {
  return (
    <PageHeader
      breadcrumb={['Admin', 'User Management', tab]}
      title={title}
      description={description}
      actions={actions}
    >
      <SecondaryTabs tabs={USER_MANAGEMENT_TABS} value={tab} onChange={onTabChange} ariaLabel="User management sections" />
    </PageHeader>
  )
}
