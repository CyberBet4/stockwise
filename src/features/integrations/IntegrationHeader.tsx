import React from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { SecondaryTabs } from '../../components/ui/SecondaryTabs'
import type { IntegrationTab } from '../../types'

export const INTEGRATION_DESCRIPTIONS: Record<IntegrationTab, string> = {
  'Integration Overview':
    'Monitor connected systems, synchronization activity and the overall health of integrations.',
  'Connected Integrations':
    'Manage external systems connected to StockWise and the data exchanged with each one.',
  'Sync Management':
    'Track synchronization runs, review history and trigger manual syncs when needed.',
  'Offline Sync Management':
    'Monitor devices working offline and records waiting to upload when connectivity returns.',
  'Errors & Conflicts':
    'Review failed records, duplicate entries and data conflicts requiring attention.',
  'Device Management':
    'Manage registered devices, their assigned users and access to StockWise.',
  'Sync Settings':
    'Configure synchronization, offline access and notification preferences.',
}

export const INTEGRATION_TABS: IntegrationTab[] = [
  'Integration Overview',
  'Connected Integrations',
  'Sync Management',
  'Offline Sync Management',
  'Errors & Conflicts',
  'Device Management',
  'Sync Settings',
]

interface IntegrationHeaderProps {
  tab: IntegrationTab
  onTabChange?: (tab: IntegrationTab) => void
  actions?: React.ReactNode
}

export function IntegrationHeader({ tab, onTabChange, actions }: IntegrationHeaderProps) {
  return (
    <PageHeader
      breadcrumb={['Admin', 'Integration & Offline Sync Management', tab]}
      title={tab}
      description={INTEGRATION_DESCRIPTIONS[tab]}
      actions={actions}
    >
      {onTabChange ? (
        <SecondaryTabs
          tabs={INTEGRATION_TABS}
          value={tab}
          onChange={onTabChange}
          ariaLabel="Integration sections"
          wrap
        />
      ) : null}
    </PageHeader>
  )
}
