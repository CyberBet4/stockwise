import React, { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Eye, Globe, RefreshCw, ShieldAlert } from '../../components/ui/icons'
import { IntegrationHeader } from './IntegrationHeader'
import { SummaryCard } from '../../components/layout/PageHeader'
import { StatusBadge } from '../../components/ui/Badge'
import { SearchInput, FilterSelect } from '../../components/ui/Field'
import { Button } from '../../components/ui/Button'
import { ActionMenu } from '../../components/ui/ActionMenu'
import { Table, TableEmpty, TableShell, Td, Th, Tr, RowActionButton } from '../../components/tables/Table'
import { Pagination } from '../../components/tables/Pagination'
import { SectionCard } from './shared'
import { OfflineDeviceDetailsModal } from './DetailsModals'
import { formatDateTime } from '../../lib/utils'
import type { IntegrationTab, OfflineDevice } from '../../types'

interface OfflineSyncManagementScreenProps {
  devices: OfflineDevice[]
  onOpenTab: (tab: IntegrationTab) => void
  onSyncDevice: (device: OfflineDevice) => void
}

const STATUS_OPTIONS = ['Pending', 'Syncing', 'Synced', 'Conflict', 'Offline']

export function OfflineSyncManagementScreen({
  devices,
  onOpenTab,
  onSyncDevice,
}: OfflineSyncManagementScreenProps) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const pageSize = 8

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return devices.filter((device) => {
      const matchesQuery =
        !q ||
        device.name.toLowerCase().includes(q) ||
        device.assignedUser.toLowerCase().includes(q) ||
        device.facility.toLowerCase().includes(q)
      return matchesQuery && (!status || device.status === status)
    })
  }, [devices, query, status])

  useEffect(() => {
    setPage(1)
  }, [query, status])

  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize)
  const selected = devices.find((device) => device.id === selectedId)

  const pendingRecords = devices.reduce((total, device) => total + device.pendingRecords, 0)
  const offlineCount = devices.filter((device) => device.status === 'Offline').length
  const syncingCount = devices.filter((device) => device.status === 'Syncing').length
  const conflictCount = devices.filter((device) => device.status === 'Conflict').length

  return (
    <div className="flex flex-col gap-4">
      <IntegrationHeader
        tab="Offline Sync Management"
        onTabChange={onOpenTab}
        actions={
          conflictCount ? (
            <Button
              variant="secondary"
              size="default"
              icon={<ShieldAlert size={15} />}
              onClick={() => onOpenTab('Errors & Conflicts')}
            >
              Review Conflicts
            </Button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryCard
          label="Registered Devices"
          value={devices.length}
          caption="Mobile and desktop clients"
        />
        <SummaryCard
          label="Pending Records"
          value={pendingRecords.toLocaleString('en-US')}
          accent="warning"
          caption="Waiting to upload"
        />
        <SummaryCard
          label="Offline Devices"
          value={offlineCount}
          accent="danger"
          caption="No recent connectivity"
        />
        <SummaryCard
          label="Syncing / Conflicts"
          value={`${syncingCount} / ${conflictCount}`}
          accent={conflictCount ? 'danger' : 'success'}
          caption="Active uploads and conflicts"
        />
      </div>

      <SectionCard
        title="Offline Device Status"
        description="Records captured on devices are cached locally and uploaded when connectivity returns."
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-[#EFEFF3] px-4 py-3">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search by device, user or facility"
            ariaLabel="Search offline devices"
            className="w-full sm:w-[300px]"
          />
          <FilterSelect
            value={status}
            onChange={setStatus}
            options={STATUS_OPTIONS.map((value) => ({ value, label: value }))}
            placeholder="All statuses"
            ariaLabel="Filter by device status"
            className="w-[160px]"
          />
          <span className="ml-auto text-[11px] font-medium text-[#989898]">
            {filtered.length} of {devices.length} devices
          </span>
        </div>

        <TableShell className="rounded-none border-0">
          <Table>
            <thead>
              <tr>
                <Th className="w-[24%]">Device</Th>
                <Th className="w-[22%]">Assigned User / Facility</Th>
                <Th className="w-[11%]" align="right">
                  Pending
                </Th>
                <Th className="w-[15%]">Last Sync</Th>
                <Th className="w-[12%]">Storage</Th>
                <Th className="w-[9%]" align="center">
                  Status
                </Th>
                <Th className="w-[7%]" align="center">
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length ? (
                pageRows.map((device) => (
                  <Tr key={device.id}>
                    <Td>
                      <button
                        type="button"
                        onClick={() => setSelectedId(device.id)}
                        className="block max-w-full truncate text-left text-[12.5px] font-semibold text-[#1E1E1E] hover:text-[#166534]"
                        title={device.name}
                      >
                        {device.name}
                      </button>
                      <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                        {device.type} · v{device.appVersion}
                      </span>
                    </Td>
                    <Td>
                      <span className="block truncate text-[12px] font-medium text-[#1E1E1E]">
                        {device.assignedUser}
                      </span>
                      <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                        {device.facility}
                      </span>
                    </Td>
                    <Td align="right" className="text-[12px] font-semibold text-[#1E1E1E]">
                      {device.pendingRecords.toLocaleString('en-US')}
                    </Td>
                    <Td className="whitespace-nowrap text-[11.5px]">
                      {formatDateTime(device.lastSync)}
                    </Td>
                    <Td>
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-full max-w-[70px] overflow-hidden rounded-full bg-[#F1F3F5]">
                          <div
                            className="h-full rounded-full bg-[#166534]"
                            style={{ width: `${device.storageUsed}%` }}
                          />
                        </div>
                        <span className="text-[10.5px] text-[#989898]">{device.storageUsed}%</span>
                      </div>
                    </Td>
                    <Td align="center">
                      <StatusBadge status={device.status} />
                    </Td>
                    <Td align="center">
                      <ActionMenu
                        ariaLabel={`Actions for ${device.name}`}
                        trigger={<RowActionButton onClick={() => {}} />}
                        items={[
                          {
                            label: 'View Details',
                            icon: <Eye size={15} />,
                            onSelect: () => setSelectedId(device.id),
                          },
                          {
                            label: 'Sync Now',
                            icon: <RefreshCw size={15} />,
                            disabled: device.status === 'Syncing' || device.pendingRecords === 0,
                            hint:
                              device.status === 'Syncing'
                                ? 'This device is already syncing.'
                                : 'There are no pending records to upload.',
                            onSelect: () => onSyncDevice(device),
                          },
                          {
                            label: 'View Conflicts',
                            icon: <AlertTriangle size={15} />,
                            disabled: device.status !== 'Conflict',
                            hint: 'No conflicts recorded for this device.',
                            onSelect: () => onOpenTab('Errors & Conflicts'),
                          },
                        ]}
                      />
                    </Td>
                  </Tr>
                ))
              ) : (
                <TableEmpty
                  colSpan={7}
                  title="No devices found"
                  description="Try adjusting your search or filters."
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
          itemLabel="devices"
        />
      </SectionCard>

      {devices.some((device) => device.status === 'Offline') ? (
        <div className="flex items-start gap-2.5 rounded-[12px] border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3">
          <Globe size={15} className="mt-0.5 shrink-0 text-[#A16207]" />
          <p className="text-[11.5px] font-medium leading-[1.5] text-[#A16207]">
            Devices that stay offline keep capturing records locally. Pending uploads will
            synchronize automatically the next time each device reconnects.
          </p>
        </div>
      ) : null}

      {selected ? (
        <OfflineDeviceDetailsModal
          open={Boolean(selectedId)}
          device={selected}
          onClose={() => setSelectedId(null)}
        />
      ) : null}
    </div>
  )
}
