import React from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { SecondaryTabs } from '../../components/ui/SecondaryTabs'
import type { MasterDataTab } from '../../types'

export const MASTER_DATA_TABS: MasterDataTab[] = [
  'Item Catalogue',
  'Categories & Classifications',
  'Units of Measurement',
  'Organisation & Facilities',
]

export const MASTER_DATA_DESCRIPTIONS: Record<MasterDataTab, string> = {
  'Item Catalogue':
    'Manage standard item records, product details and inventory classifications across your organisation.',
  'Categories & Classifications':
    'Organise inventory items into standard categories and classifications.',
  'Units of Measurement':
    'Manage standard measurement units and packaging conversions used across inventory operations.',
  'Organisation & Facilities':
    'Manage organisations, facilities and warehouse locations registered in StockWise.',
}

interface MasterDataHeaderProps {
  tab: MasterDataTab
  onTabChange: (tab: MasterDataTab) => void
  actions?: React.ReactNode
}

export function MasterDataHeader({
  tab,
  onTabChange,
  actions,
}: MasterDataHeaderProps) {
  return (
    <PageHeader
      breadcrumb={['Admin', 'Master Data Management', tab]}
      title={tab}
      description={MASTER_DATA_DESCRIPTIONS[tab]}
      actions={actions}
    >
      <SecondaryTabs
        tabs={MASTER_DATA_TABS}
        value={tab}
        onChange={onTabChange}
        ariaLabel="Master data management sections"
      />
    </PageHeader>
  )
}
