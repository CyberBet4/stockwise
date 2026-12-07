import React, { useEffect, useMemo, useState } from 'react'
import { Eye, RefreshCw } from '../../components/ui/icons'
import { IntegrationHeader } from './IntegrationHeader'
import { SummaryCard } from '../../components/layout/PageHeader'
import { StatusBadge } from '../../components/ui/Badge'
import { SearchInput, FilterSelect } from '../../components/ui/Field'
import { Button } from '../../components/ui/Button'
import { ActionMenu } from '../../components/ui/ActionMenu'
import { Table, TableEmpty, TableShell, Td, Th, Tr, RowActionButton } from '../../components/tables/Table'
import { Pagination } from '../../components/tables/Pagination'
import { SectionCard } from './shared'
import { SyncDetailsModal } from './DetailsModals'
import { formatDateTime } from '../../lib/utils'
import { SYNC_DATA_TYPES } from '../../data/integrations'
import type { IntegrationTab, SyncActivity } from '../../types'

interface SyncManagementScreenProps {
  activities: SyncActivity[]
  onOpenTab: (tab: IntegrationTab) => void
  onManualSync: () => void
}

const STATUS_OPTIONS = ['Successful', 'Pending', 'Failed', 'In Progress']
const DIRECTION_OPTIONS = ['Inbound', 'Outbound', 'Bidirectional']

export function SyncManagementScreen({
  activities,
  onOpenTab,
  onManualSync,
}: SyncManagementScreenProps) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [dataType, setDataType] = useState('')
  const [direction, setDirection] = useState('')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const pageSize = 8

  const sorted = useMemo(
    () => [...activities].sort((a, b) => b.date.localeCompare(a.date)),
    [activities],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return sorted.filter((activity) => {
      const matchesQuery =
        !q ||
        activity.integrationName.toLowerCase().includes(q) ||
        activity.id.toLowerCase().includes(q) ||
        activity.dataType.toLowerCase().includes(q)
      return (
        matchesQuery &&
        (!status || activity.status === status) &&
        (!dataType || activity.dataType === dataType) &&
        (!direction || activity.direction === direction)
      )
    })
  }, [sorted, query, status, dataType, direction])

  useEffect(() => {
    setPage(1)
  }, [query, status, dataType, direction])

  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize)
  const selected = activities.find((activity) => activity.id === selectedId)

  const successful = activities.filter((activity) => activity.status === 'Successful').length
  const pending = activities.filter(
    (activity) => activity.status === 'Pending' || activity.status === 'In Progress',
  ).length
  const failed = activities.filter((activity) => activity.status === 'Failed').length
  const totalRecords = activities
    .filter((activity) => activity.status === 'Successful')
    .reduce((total, activity) => total + activity.records, 0)

  return (
    <div className="flex flex-col gap-4">
      <IntegrationHeader
        tab="Sync Management"
        onTabChange={onOpenTab}
        actions={
          <Button
            variant="primary"
            size="default"
            icon={<RefreshCw size={15} />}
            onClick={onManualSync}
          >
            Run Manual Sync
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryCard
          label="Total Sync Runs"
          value={activities.length}
          caption="Recorded synchronization attempts"
        />
        <SummaryCard
          label="Successful Runs"
          value={successful}
          accent="success"
          caption="Completed without exceptions"
        />
        <SummaryCard
          label="Pending or In Progress"
          value={pending}
          accent="warning"
          caption="Queued or currently running"
        />
        <SummaryCard
          label="Failed Runs"
          value={failed}
          accent="danger"
          caption="Require investigation"
        />
      </div>

      <SectionCard
        title="Synchronization History"
        description={`${totalRecords.toLocaleString('en-US')} records exchanged across successful runs.`}
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-[#EFEFF3] px-4 py-3">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search by sync ID or integration"
            ariaLabel="Search synchronization runs"
            className="w-full sm:w-[280px]"
          />
          <FilterSelect
            value={status}
            onChange={setStatus}
            options={STATUS_OPTIONS.map((value) => ({ value, label: value }))}
            placeholder="All statuses"
            ariaLabel="Filter by sync status"
            className="w-[150px]"
          />
          <FilterSelect
            value={dataType}
            onChange={setDataType}
            options={SYNC_DATA_TYPES.map((value) => ({ value, label: value }))}
            placeholder="All data types"
            ariaLabel="Filter by data type"
            className="w-[170px]"
          />
          <FilterSelect
            value={direction}
            onChange={setDirection}
            options={DIRECTION_OPTIONS.map((value) => ({ value, label: value }))}
            placeholder="All directions"
            ariaLabel="Filter by direction"
            className="w-[150px]"
          />
          <span className="ml-auto text-[11px] font-medium text-[#989898]">
            {filtered.length} of {activities.length} runs
          </span>
        </div>

        <TableShell className="rounded-none border-0">
          <Table>
            <thead>
              <tr>
                <Th className="w-[12%]">Sync ID</Th>
                <Th className="w-[24%]">Integration</Th>
                <Th className="w-[17%]">Data Type</Th>
                <Th className="w-[11%]">Direction</Th>
                <Th className="w-[9%]" align="right">
                  Records
                </Th>
                <Th className="w-[16%]">Sync Date</Th>
                <Th className="w-[8%]" align="center">
                  Status
                </Th>
                <Th className="w-[3%]" align="center">
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length ? (
                pageRows.map((activity) => (
                  <Tr key={activity.id}>
                    <Td className="whitespace-nowrap text-[12px] font-semibold text-[#1E1E1E]">
                      {activity.id}
                    </Td>
                    <Td>
                      <button
                        type="button"
                        onClick={() => setSelectedId(activity.id)}
                        className="block max-w-full truncate text-left text-[12.5px] font-semibold text-[#1E1E1E] hover:text-[#166534]"
                        title={activity.integrationName}
                      >
                        {activity.integrationName}
                      </button>
                      <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                        {activity.duration === '—' ? 'Duration pending' : activity.duration}
                      </span>
                    </Td>
                    <Td className="text-[12px] text-[#4B4B4B]">
                      <span className="block truncate">{activity.dataType}</span>
                    </Td>
                    <Td className="text-[12px] text-[#4B4B4B]">{activity.direction}</Td>
                    <Td align="right" className="text-[12px] font-semibold text-[#1E1E1E]">
                      {activity.records.toLocaleString('en-US')}
                    </Td>
                    <Td className="whitespace-nowrap text-[11.5px]">
                      {formatDateTime(activity.date)}
                    </Td>
                    <Td align="center">
                      <StatusBadge status={activity.status} />
                    </Td>
                    <Td align="center">
                      <ActionMenu
                        ariaLabel={`Actions for ${activity.id}`}
                        trigger={<RowActionButton onClick={() => {}} />}
                        items={[
                          {
                            label: 'View Details',
                            icon: <Eye size={15} />,
                            onSelect: () => setSelectedId(activity.id),
                          },
                          {
                            label: 'Run Manual Sync',
                            icon: <RefreshCw size={15} />,
                            onSelect: onManualSync,
                          },
                        ]}
                      />
                    </Td>
                  </Tr>
                ))
              ) : (
                <TableEmpty
                  colSpan={8}
                  title="No sync runs found"
                  description="Try adjusting your search or filters, or run a manual sync."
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
          itemLabel="sync runs"
        />
      </SectionCard>

      {selected ? (
        <SyncDetailsModal
          open={Boolean(selectedId)}
          activity={selected}
          onClose={() => setSelectedId(null)}
        />
      ) : null}
    </div>
  )
}
