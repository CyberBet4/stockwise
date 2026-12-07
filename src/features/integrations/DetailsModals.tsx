import React from 'react'
import {
  ArrowLeftRight,
  Clock3,
  Database,
  Globe,
  Layers,
  Monitor,
  RefreshCw,
  ShieldAlert,
  User,
} from '../../components/ui/icons'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Badge, StatusBadge } from '../../components/ui/Badge'
import { DetailGrid } from './shared'
import { formatDateTime, formatDate } from '../../lib/utils'
import { formatSyncTime, integrationSuccessRate } from './integrationUtils'
import type {
  DeviceRecord,
  IntegrationRecord,
  OfflineDevice,
  SyncActivity,
  SyncIssue,
} from '../../types'

function SummaryBanner({
  icon,
  title,
  subtitle,
  badges,
}: {
  icon: React.ReactNode
  title: string
  subtitle: string
  badges?: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3.5 rounded-[12px] border border-[#E5E7EB] bg-[#FBFBFB] p-3.5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#E8F0EB] text-[#166534]">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[15px] font-semibold leading-[1.3] text-[#1E1E1E]">
          {title}
        </h3>
        <p className="mt-0.5 truncate text-[11.5px] font-medium text-[#686868]">{subtitle}</p>
        {badges ? <div className="mt-2 flex flex-wrap items-center gap-1.5">{badges}</div> : null}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Integration details                                                */
/* ------------------------------------------------------------------ */

export function IntegrationDetailsModal({
  open,
  integration,
  activities,
  onClose,
}: {
  open: boolean
  integration: IntegrationRecord
  activities: SyncActivity[]
  onClose: () => void
}) {
  const recent = activities
    .filter((activity) => activity.integrationId === integration.id)
    .slice(0, 4)
  const rate = integrationSuccessRate(integration, activities)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Integration Details"
      subtitle={integration.name}
      width="lg"
      footer={
        <Button variant="secondary" size="compact" fullWidth onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <SummaryBanner
          icon={<Database size={20} />}
          title={integration.name}
          subtitle={`${integration.provider} · ${integration.category}`}
          badges={
            <>
              <StatusBadge status={integration.status} />
              <Badge tone="muted" variant="tag">
                {integration.frequency}
              </Badge>
            </>
          }
        />

        <DetailGrid
          items={[
            {
              label: 'Last successful sync',
              value: formatSyncTime(integration.lastSync),
            },
            { label: 'Sync frequency', value: integration.frequency },
            { label: 'Integration owner', value: integration.owner },
            { label: 'Connected on', value: formatDate(integration.connectedAt) },
            {
              label: 'Health',
              value: rate === null ? 'No runs yet' : `${rate}% successful`,
            },
            { label: 'Records synced', value: String(activities.filter((activity) => activity.integrationId === integration.id).reduce((total, activity) => total + activity.records, 0)) },
          ]}
        />

        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#989898]">
            Endpoint
          </p>
          <p className="mt-1 break-all rounded-[10px] border border-[#EEEFF2] bg-white px-3 py-2 text-[11.5px] font-medium text-[#4B4B4B]">
            {integration.endpoint}
          </p>
        </div>

        {integration.description ? (
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#989898]">
              Description
            </p>
            <p className="mt-1 rounded-[10px] border border-[#EEEFF2] bg-white px-3 py-2 text-[11.5px] leading-[1.55] text-[#4B4B4B]">
              {integration.description}
            </p>
          </div>
        ) : null}

        <div>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Recent synchronization
          </h4>
          {recent.length ? (
            <div className="overflow-hidden rounded-[12px] border border-[#EEEFF2]">
              {recent.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center justify-between gap-3 border-b border-[#EFEFF3] px-3 py-2.5 last:border-b-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[11.5px] font-semibold text-[#1E1E1E]">
                      {activity.dataType}
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-[#989898]">
                      {formatDateTime(activity.date)} · {activity.records} records
                    </p>
                  </div>
                  <StatusBadge status={activity.status} />
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-[12px] border border-dashed border-[#E2E8F0] px-3 py-5 text-center text-[11.5px] text-[#989898]">
              No synchronization runs recorded for this integration yet.
            </p>
          )}
        </div>
      </div>
    </Modal>
  )
}

/* ------------------------------------------------------------------ */
/* Sync run details                                                   */
/* ------------------------------------------------------------------ */

export function SyncDetailsModal({
  open,
  activity,
  onClose,
}: {
  open: boolean
  activity: SyncActivity
  onClose: () => void
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Synchronization Details"
      subtitle={activity.id}
      width="lg"
      footer={
        <Button variant="secondary" size="compact" fullWidth onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <SummaryBanner
          icon={<RefreshCw size={20} />}
          title={`${activity.dataType} · ${activity.direction}`}
          subtitle={activity.integrationName}
          badges={<StatusBadge status={activity.status} />}
        />
        <DetailGrid
          items={[
            { label: 'Sync ID', value: activity.id },
            { label: 'Integration', value: activity.integrationName },
            { label: 'Data type', value: activity.dataType },
            { label: 'Direction', value: activity.direction },
            { label: 'Records processed', value: String(activity.records) },
            { label: 'Duration', value: activity.duration },
            { label: 'Sync date', value: formatDateTime(activity.date) },
            { label: 'Status', value: <StatusBadge status={activity.status} /> },
          ]}
        />
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#989898]">
            Summary
          </p>
          <p className="mt-1 rounded-[10px] border border-[#EEEFF2] bg-white px-3 py-2 text-[11.5px] leading-[1.55] text-[#4B4B4B]">
            {activity.message}
          </p>
        </div>
      </div>
    </Modal>
  )
}

/* ------------------------------------------------------------------ */
/* Offline device details                                             */
/* ------------------------------------------------------------------ */

export function OfflineDeviceDetailsModal({
  open,
  device,
  onClose,
}: {
  open: boolean
  device: OfflineDevice
  onClose: () => void
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Offline Device Details"
      subtitle={device.name}
      width="lg"
      footer={
        <Button variant="secondary" size="compact" fullWidth onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <SummaryBanner
          icon={<Globe size={20} />}
          title={device.name}
          subtitle={`${device.type} · ${device.facility}`}
          badges={<StatusBadge status={device.status} />}
        />
        <DetailGrid
          items={[
            { label: 'Assigned user', value: device.assignedUser },
            { label: 'Facility', value: device.facility },
            { label: 'Pending records', value: String(device.pendingRecords) },
            { label: 'Last sync', value: formatSyncTime(device.lastSync) },
            { label: 'App version', value: device.appVersion },
            { label: 'Storage used', value: `${device.storageUsed}%` },
          ]}
        />
        {device.pendingRecords > 0 ? (
          <div className="rounded-[12px] border border-[#FDE68A] bg-[#FFFBEB] p-3">
            <p className="text-[12px] font-semibold text-[#A16207]">
              {device.pendingRecords} records waiting to synchronize
            </p>
            <p className="mt-0.5 text-[11px] leading-[1.5] text-[#A16207]">
              These records are stored on the device and will upload automatically when
              connectivity returns.
            </p>
          </div>
        ) : null}
      </div>
    </Modal>
  )
}

/* ------------------------------------------------------------------ */
/* Issue details                                                      */
/* ------------------------------------------------------------------ */

export function IssueDetailsModal({
  open,
  issue,
  onClose,
}: {
  open: boolean
  issue: SyncIssue
  onClose: () => void
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Error & Conflict Details"
      subtitle={`${issue.id} · ${issue.recordId}`}
      width="lg"
      footer={
        <Button variant="secondary" size="compact" fullWidth onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <SummaryBanner
          icon={<ShieldAlert size={20} />}
          title={issue.type}
          subtitle={`${issue.sourceType}: ${issue.source}`}
          badges={<StatusBadge status={issue.status} />}
        />
        <DetailGrid
          items={[
            { label: 'Record ID', value: issue.recordId },
            { label: 'Integration or device', value: issue.source },
            { label: 'Error type', value: issue.type },
            { label: 'Affected records', value: String(issue.affectedRecords) },
            { label: 'Date', value: formatDateTime(issue.date) },
            { label: 'Status', value: <StatusBadge status={issue.status} /> },
          ]}
        />
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#989898]">
            Details
          </p>
          <p className="mt-1 rounded-[10px] border border-[#EEEFF2] bg-white px-3 py-2 text-[11.5px] leading-[1.55] text-[#4B4B4B]">
            {issue.details}
          </p>
        </div>
        {issue.resolution ? (
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#989898]">
              Resolution
            </p>
            <p className="mt-1 rounded-[10px] border border-[#B7CFC0] bg-[#F0F5F2] px-3 py-2 text-[11.5px] leading-[1.55] text-[#0C381D]">
              {issue.resolution}
            </p>
          </div>
        ) : null}
      </div>
    </Modal>
  )
}

/* ------------------------------------------------------------------ */
/* Device details                                                     */
/* ------------------------------------------------------------------ */

export function DeviceDetailsModal({
  open,
  device,
  onClose,
}: {
  open: boolean
  device: DeviceRecord
  onClose: () => void
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Device Details"
      subtitle={device.name}
      width="lg"
      footer={
        <Button variant="secondary" size="compact" fullWidth onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <SummaryBanner
          icon={<Monitor size={20} />}
          title={device.name}
          subtitle={`${device.type} · ${device.facility}`}
          badges={<StatusBadge status={device.status} />}
        />
        <DetailGrid
          items={[
            { label: 'Assigned user', value: device.assignedUser },
            { label: 'Device type', value: device.type },
            { label: 'Last sync', value: formatSyncTime(device.lastSync) },
            { label: 'Registered on', value: formatDate(device.registeredAt) },
            { label: 'Operating system', value: device.os },
            { label: 'App version', value: device.appVersion },
            { label: 'Pending records', value: String(device.pendingRecords) },
            { label: 'Status', value: <StatusBadge status={device.status} /> },
          ]}
        />
        {device.status === 'Offline' ? (
          <div className="rounded-[12px] border border-[#FDE68A] bg-[#FFFBEB] p-3">
            <p className="text-[12px] font-semibold text-[#A16207]">Device is currently offline</p>
            <p className="mt-0.5 text-[11px] leading-[1.5] text-[#A16207]">
              The device has not synchronized since {formatSyncTime(device.lastSync)}.
            </p>
          </div>
        ) : null}
        {device.status === 'Revoked' ? (
          <div className="rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] p-3">
            <p className="text-[12px] font-semibold text-[#B91C1C]">Access revoked</p>
            <p className="mt-0.5 text-[11px] leading-[1.5] text-[#B91C1C]">
              This device can no longer sign in to StockWise or synchronize records.
            </p>
          </div>
        ) : null}
      </div>
    </Modal>
  )
}

export const integrationDetailIcons = {
  clock: <Clock3 size={13} />,
  user: <User size={13} />,
  layers: <Layers size={13} />,
  globe: <Globe size={13} />,
  direction: <ArrowLeftRight size={13} />,
}
