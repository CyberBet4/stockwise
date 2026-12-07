import React, { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Eye, Pencil, Plus, RefreshCw, ShieldAlert, UserX } from '../../components/ui/icons'
import { IntegrationHeader } from './IntegrationHeader'
import { SummaryCard } from '../../components/layout/PageHeader'
import { StatusBadge } from '../../components/ui/Badge'
import { SearchInput, FilterSelect } from '../../components/ui/Field'
import { Button } from '../../components/ui/Button'
import { ActionMenu } from '../../components/ui/ActionMenu'
import { Table, TableEmpty, TableShell, Td, Th, Tr, RowActionButton } from '../../components/tables/Table'
import { Pagination } from '../../components/tables/Pagination'
import { SectionCard } from './shared'
import { IntegrationDetailsModal } from './DetailsModals'
import { formatSyncTime, integrationSuccessRate } from './integrationUtils'
import { INTEGRATION_CATEGORIES } from '../../types'
import type { IntegrationRecord, IntegrationTab, SyncActivity } from '../../types'

interface ConnectedIntegrationsScreenProps {
  integrations: IntegrationRecord[]
  activities: SyncActivity[]
  onOpenTab: (tab: IntegrationTab) => void
  onAdd: () => void
  onEdit: (integration: IntegrationRecord) => void
  onManualSync: () => void
  onToggleStatus: (integration: IntegrationRecord) => void
}

const STATUS_OPTIONS = ['Active', 'Inactive', 'Failed', 'Connecting']

export function ConnectedIntegrationsScreen({
  integrations,
  activities,
  onOpenTab,
  onAdd,
  onEdit,
  onManualSync,
  onToggleStatus,
}: ConnectedIntegrationsScreenProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const pageSize = 8

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return integrations.filter((integration) => {
      const matchesQuery =
        !q ||
        integration.name.toLowerCase().includes(q) ||
        integration.provider.toLowerCase().includes(q) ||
        integration.owner.toLowerCase().includes(q)
      const matchesCategory = !category || integration.category === category
      const matchesStatus = !status || integration.status === status
      return matchesQuery && matchesCategory && matchesStatus
    })
  }, [integrations, query, category, status])

  useEffect(() => {
    setPage(1)
  }, [query, category, status])

  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize)
  const selected = integrations.find((integration) => integration.id === selectedId)

  const activeCount = integrations.filter((item) => item.status === 'Active').length
  const failedCount = integrations.filter((item) => item.status === 'Failed').length
  const inactiveCount = integrations.filter((item) => item.status === 'Inactive').length

  return (
    <div className="flex flex-col gap-4">
      <IntegrationHeader
        tab="Connected Integrations"
        onTabChange={onOpenTab}
        actions={
          <Button variant="primary" size="default" icon={<Plus size={15} />} onClick={onAdd}>
            Add Integration
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryCard
          label="Total Integrations"
          value={integrations.length}
          caption="External systems registered"
        />
        <SummaryCard
          label="Active Integrations"
          value={activeCount}
          accent="success"
          caption="Syncing normally"
        />
        <SummaryCard
          label="Failed Integrations"
          value={failedCount}
          accent="danger"
          caption="Require attention"
        />
        <SummaryCard
          label="Inactive Integrations"
          value={inactiveCount}
          accent="warning"
          caption="Paused or disconnected"
        />
      </div>

      <SectionCard
        title="All Integrations"
        description="Every external system connected to StockWise and its current health."
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-[#EFEFF3] px-4 py-3">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search by name, provider or owner"
            ariaLabel="Search integrations"
            className="w-full sm:w-[290px]"
          />
          <FilterSelect
            value={category}
            onChange={setCategory}
            options={INTEGRATION_CATEGORIES.map((value) => ({ value, label: value }))}
            placeholder="All categories"
            ariaLabel="Filter by category"
            className="w-[180px]"
          />
          <FilterSelect
            value={status}
            onChange={setStatus}
            options={STATUS_OPTIONS.map((value) => ({ value, label: value }))}
            placeholder="All statuses"
            ariaLabel="Filter by status"
            className="w-[150px]"
          />
          <span className="ml-auto text-[11px] font-medium text-[#989898]">
            {filtered.length} of {integrations.length} integrations
          </span>
        </div>

        <TableShell className="rounded-none border-0">
          <Table>
            <thead>
              <tr>
                <Th className="w-[26%]">Integration</Th>
                <Th className="w-[16%]">Category</Th>
                <Th className="w-[13%]" align="center">
                  Status
                </Th>
                <Th className="w-[15%]">Last Sync</Th>
                <Th className="w-[13%]">Frequency</Th>
                <Th className="w-[12%]">Owner</Th>
                <Th className="w-[5%]" align="center">
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length ? (
                pageRows.map((integration) => {
                  const rate = integrationSuccessRate(integration, activities)
                  return (
                    <Tr key={integration.id}>
                      <Td>
                        <button
                          type="button"
                          onClick={() => setSelectedId(integration.id)}
                          className="block max-w-full truncate text-left text-[13px] font-semibold text-[#1E1E1E] hover:text-[#166534]"
                          title={integration.name}
                        >
                          {integration.name}
                        </button>
                        <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                          {integration.provider} ·{' '}
                          {rate === null ? 'No runs yet' : `${rate}% success`}
                        </span>
                      </Td>
                      <Td className="text-[12px] text-[#4B4B4B]">
                        <span className="block truncate">{integration.category}</span>
                      </Td>
                      <Td align="center">
                        <StatusBadge status={integration.status} />
                      </Td>
                      <Td className="whitespace-nowrap text-[11.5px]">
                        {formatSyncTime(integration.lastSync)}
                      </Td>
                      <Td className="text-[12px] text-[#4B4B4B]">
                        <span className="block truncate">{integration.frequency}</span>
                      </Td>
                      <Td className="text-[12px] text-[#4B4B4B]">
                        <span className="block truncate">{integration.owner}</span>
                      </Td>
                      <Td align="center">
                        <ActionMenu
                          ariaLabel={`Actions for ${integration.name}`}
                          trigger={<RowActionButton onClick={() => {}} />}
                          items={[
                            {
                              label: 'View Details',
                              icon: <Eye size={15} />,
                              onSelect: () => setSelectedId(integration.id),
                            },
                            {
                              label: 'Edit Integration',
                              icon: <Pencil size={15} />,
                              onSelect: () => onEdit(integration),
                            },
                            {
                              label: 'Run Manual Sync',
                              icon: <RefreshCw size={15} />,
                              disabled: integration.status === 'Inactive',
                              hint: 'Activate the integration to run a sync.',
                              onSelect: onManualSync,
                            },
                            {
                              label:
                                integration.status === 'Active'
                                  ? 'Deactivate Integration'
                                  : integration.status === 'Failed'
                                    ? 'Retry Connection'
                                    : 'Activate Integration',
                              icon:
                                integration.status === 'Active' ? (
                                  <UserX size={15} />
                                ) : (
                                  <CheckCircle2 size={15} />
                                ),
                              tone: integration.status === 'Active' ? 'danger' : 'default',
                              onSelect: () => onToggleStatus(integration),
                            },
                          ]}
                        />
                      </Td>
                    </Tr>
                  )
                })
              ) : (
                <TableEmpty
                  colSpan={7}
                  title="No integrations found"
                  description="Try adjusting your search or filters, or add a new integration."
                />
              )}
            </tbody>
          </Table>
        </TableShell>

        <Pagination
          page={page}
          pageSize={pageSize}
          total={filtered.length}
          onPageChange={setPage}
          itemLabel="integrations"
        />
      </SectionCard>

      {failedCount ? (
        <button
          type="button"
          onClick={() => onOpenTab('Errors & Conflicts')}
          className="flex items-center gap-2 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-left"
        >
          <ShieldAlert size={15} className="text-[#B91C1C]" />
          <span className="text-[12px] font-medium text-[#B91C1C]">
            {failedCount} integration{failedCount === 1 ? '' : 's'} failing. Review errors and
            conflicts.
          </span>
        </button>
      ) : null}

      {selected ? (
        <IntegrationDetailsModal
          open={Boolean(selectedId)}
          integration={selected}
          activities={activities}
          onClose={() => setSelectedId(null)}
        />
      ) : null}
    </div>
  )
}
