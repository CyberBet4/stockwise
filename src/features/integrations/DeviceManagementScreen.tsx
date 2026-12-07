import React, { useEffect, useMemo, useState } from 'react'
import { Eye, Monitor, UserX } from '../../components/ui/icons'
import { IntegrationHeader } from './IntegrationHeader'
import { SummaryCard } from '../../components/layout/PageHeader'
import { StatusBadge } from '../../components/ui/Badge'
import { SearchInput, FilterSelect } from '../../components/ui/Field'
import { Button } from '../../components/ui/Button'
import { ActionMenu } from '../../components/ui/ActionMenu'
import { ConfirmModal } from '../../components/ui/ConfirmModal'
import { Table, TableEmpty, TableShell, Td, Th, Tr, RowActionButton } from '../../components/tables/Table'
import { Pagination } from '../../components/tables/Pagination'
import { SectionCard } from './shared'
import { DeviceDetailsModal } from './DetailsModals'
import { formatDate, formatDateTime } from '../../lib/utils'
import type { DeviceRecord, IntegrationTab } from '../../types'

interface DeviceManagementScreenProps {
  devices: DeviceRecord[]
  onOpenTab: (tab: IntegrationTab) => void
  onRevoke: (deviceId: string) => void
}

const STATUS_OPTIONS = ['Active', 'Offline', 'Revoked']
const TYPE_OPTIONS = [
  'Android Tablet',
  'Handheld Scanner',
  'Rugged Tablet',
  'Laptop',
  'Desktop Workstation',
  'Smartphone',
]

export function DeviceManagementScreen({
  devices,
  onOpenTab,
  onRevoke,
}: DeviceManagementScreenProps) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [type, setType] = useState('')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [revokingId, setRevokingId] = useState<string | null>(null)
  const pageSize = 8

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return devices.filter((device) => {
      const matchesQuery =
        !q ||
        device.name.toLowerCase().includes(q) ||
        device.assignedUser.toLowerCase().includes(q) ||
        device.facility.toLowerCase().includes(q)
      return (
        matchesQuery && (!status || device.status === status) && (!type || device.type === type)
      )
    })
  }, [devices, query, status, type])

  useEffect(() => {
    setPage(1)
  }, [query, status, type])

  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize)
  const selected = devices.find((device) => device.id === selectedId)
  const revoking = devices.find((device) => device.id === revokingId)

  const activeCount = devices.filter((device) => device.status === 'Active').length
  const offlineCount = devices.filter((device) => device.status === 'Offline').length
  const revokedCount = devices.filter((device) => device.status === 'Revoked').length

  return (
    <div className="flex flex-col gap-4">
      <IntegrationHeader
        tab="Device Management"
        onTabChange={onOpenTab}
        actions={
          <Button
            variant="secondary"
            size="default"
            icon={<Monitor size={15} />}
            onClick={() => onOpenTab('Offline Sync Management')}
          >
            Offline Devices
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryCard
          label="Registered Devices"
          value={devices.length}
          caption="Devices linked to StockWise"
        />
        <SummaryCard
          label="Active Devices"
          value={activeCount}
          accent="success"
          caption="Currently authorized"
        />
        <SummaryCard
          label="Offline Devices"
          value={offlineCount}
          accent="warning"
          caption="No recent synchronization"
        />
        <SummaryCard
          label="Revoked Devices"
          value={revokedCount}
          accent="danger"
          caption="Access withdrawn"
        />
      </div>

      <SectionCard
        title="Registered Devices"
        description="Devices authorized to access StockWise and synchronize records."
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-[#EFEFF3] px-4 py-3">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search by device, user or facility"
            ariaLabel="Search devices"
            className="w-full sm:w-[300px]"
          />
          <FilterSelect
            value={type}
            onChange={setType}
            options={TYPE_OPTIONS.map((value) => ({ value, label: value }))}
            placeholder="All device types"
            ariaLabel="Filter by device type"
            className="w-[165px]"
          />
          <FilterSelect
            value={status}
            onChange={setStatus}
            options={STATUS_OPTIONS.map((value) => ({ value, label: value }))}
            placeholder="All statuses"
            ariaLabel="Filter by device status"
            className="w-[150px]"
          />
          <span className="ml-auto text-[11px] font-medium text-[#989898]">
            {filtered.length} of {devices.length} devices
          </span>
        </div>

        <TableShell className="rounded-none border-0">
          <Table>
            <thead>
              <tr>
                <Th className="w-[21%]">Device</Th>
                <Th className="w-[18%]">Assigned User</Th>
                <Th className="w-[14%]">Platform</Th>
                <Th className="w-[14%]">Last Sync</Th>
                <Th className="w-[11%]">Registered</Th>
                <Th className="w-[8%]" align="right">
                  Pending
                </Th>
                <Th className="w-[9%]" align="center">
                  Status
                </Th>
                <Th className="w-[5%]" align="center">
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
                        {device.type} · {device.facility}
                      </span>
                    </Td>
                    <Td className="text-[12px] text-[#4B4B4B]">
                      <span className="block truncate">{device.assignedUser}</span>
                    </Td>
                    <Td className="text-[11.5px] text-[#4B4B4B]">
                      <span className="block truncate">{device.os}</span>
                      <span className="mt-0.5 block text-[10.5px] text-[#989898]">
                        v{device.appVersion}
                      </span>
                    </Td>
                    <Td className="whitespace-nowrap text-[11.5px]">
                      {formatDateTime(device.lastSync)}
                    </Td>
                    <Td className="whitespace-nowrap text-[11.5px]">
                      {formatDate(device.registeredAt)}
                    </Td>
                    <Td align="right" className="text-[12px] font-semibold text-[#1E1E1E]">
                      {device.pendingRecords}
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
                            label: 'Revoke Access',
                            icon: <UserX size={15} />,
                            tone: 'danger',
                            disabled: device.status === 'Revoked',
                            hint: 'Access has already been revoked for this device.',
                            onSelect: () => setRevokingId(device.id),
                          },
                        ]}
                      />
                    </Td>
                  </Tr>
                ))
              ) : (
                <TableEmpty
                  colSpan={8}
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

      {selected ? (
        <DeviceDetailsModal
          open={Boolean(selectedId)}
          device={selected}
          onClose={() => setSelectedId(null)}
        />
      ) : null}

      <ConfirmModal
        open={Boolean(revokingId)}
        onClose={() => setRevokingId(null)}
        onConfirm={() => {
          if (revokingId) onRevoke(revokingId)
          setRevokingId(null)
        }}
        title="Revoke device access?"
        message={
          revoking
            ? `${revoking.name} will no longer be able to sign in to StockWise or synchronize records.`
            : ''
        }
        confirmLabel="Revoke Access"
        tone="danger"
        icon="user-x"
      />
    </div>
  )
}
