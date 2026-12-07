import React, { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Database,
  Eye,
  RefreshCw,
  ShieldAlert,
  UserX,
  AlertCircle,
} from '../../components/ui/icons'
import { IntegrationHeader } from './IntegrationHeader'
import { SummaryCard } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { ActionMenu } from '../../components/ui/ActionMenu'
import { Table, TableShell, Td, Th, Tr, RowActionButton } from '../../components/tables/Table'
import { formatDate, formatDateTime } from '../../lib/utils'
import type {
  IntegrationRecord,
  IntegrationTab,
  SyncActivity,
  SyncIssue,
} from '../../types'
import { SectionCard } from './shared'
import { formatSyncTime, integrationSuccessRate, pendingIssues } from './integrationUtils'
import { IntegrationDetailsModal, SyncDetailsModal } from './DetailsModals'

interface OverviewScreenProps {
  integrations: IntegrationRecord[]
  activities: SyncActivity[]
  issues: SyncIssue[]
  onOpenTab: (tab: IntegrationTab) => void
}

export function OverviewScreen({
  integrations,
  activities,
  issues,
  onOpenTab,
}: OverviewScreenProps) {
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null)
  const [selectedIntegrationId, setSelectedIntegrationId] = useState<string | null>(null)

  const sortedActivity = useMemo(
    () => [...activities].sort((a, b) => b.date.localeCompare(a.date)),
    [activities],
  )
  const recentActivity = sortedActivity.slice(0, 6)
  const latestSuccess = sortedActivity.find((activity) => activity.status === 'Successful')
  const openIssues = pendingIssues(issues)

  const activeCount = integrations.filter((item) => item.status === 'Active').length
  const inactiveCount = integrations.filter((item) => item.status === 'Inactive').length
  const failedCount = integrations.filter((item) => item.status === 'Failed').length
  const pendingCount = activities.filter(
    (activity) => activity.status === 'Pending' || activity.status === 'In Progress',
  ).length

  const selectedActivity = activities.find((activity) => activity.id === selectedActivityId)
  const selectedIntegration = integrations.find(
    (integration) => integration.id === selectedIntegrationId,
  )

  return (
    <div className="flex flex-col gap-4">
      <IntegrationHeader
        tab="Integration Overview"
        onTabChange={onOpenTab}
        actions={
          <>
            <Button
              variant="secondary"
              size="default"
              icon={<ShieldAlert size={15} />}
              onClick={() => onOpenTab('Errors & Conflicts')}
            >
              Review Errors
            </Button>
            <Button
              variant="primary"
              size="default"
              icon={<RefreshCw size={15} />}
              onClick={() => onOpenTab('Sync Management')}
            >
              Sync Management
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <SummaryCard
          label="Total Integrations"
          value={integrations.length}
          caption="Connected external systems"
        />
        <SummaryCard
          label="Active Integrations"
          value={activeCount}
          accent="success"
          caption="Syncing normally"
        />
        <SummaryCard
          label="Inactive Integrations"
          value={inactiveCount}
          accent="warning"
          caption="Paused or disconnected"
        />
        <SummaryCard
          label="Failed Integrations"
          value={failedCount}
          accent="danger"
          caption="Require attention"
        />
        <SummaryCard
          label="Pending Sync Activities"
          value={pendingCount}
          accent="warning"
          caption="Queued or in progress"
        />
        <SummaryCard
          label="Last Successful Sync"
          value={latestSuccess ? formatDate(latestSuccess.date) : '—'}
          caption={latestSuccess ? formatDateTime(latestSuccess.date) : 'No successful sync yet'}
        />
      </div>

      <SectionCard
        title="Recent Synchronization Activity"
        description="The latest data exchanges across all connected integrations."
        actions={
          <Button
            variant="ghost"
            size="small"
            iconRight={<ArrowRight size={13} />}
            onClick={() => onOpenTab('Sync Management')}
          >
            View all
          </Button>
        }
      >
        <TableShell className="rounded-none border-0">
          <Table>
            <thead>
              <tr>
                <Th className="w-[26%]">Integration Name</Th>
                <Th className="w-[18%]">Data Type</Th>
                <Th className="w-[20%]">Sync Date</Th>
                <Th className="w-[14%]" align="center">
                  Status
                </Th>
                <Th className="w-[12%]" align="center">
                  <span className="sr-only">Action</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {recentActivity.length ? (
                recentActivity.map((activity) => (
                  <Tr key={activity.id}>
                    <Td>
                      <button
                        type="button"
                        onClick={() => setSelectedActivityId(activity.id)}
                        className="block max-w-full truncate text-left text-[13px] font-semibold text-[#1E1E1E] hover:text-[#166534]"
                        title={activity.integrationName}
                      >
                        {activity.integrationName}
                      </button>
                      <span className="mt-0.5 block text-[10.5px] text-[#989898]">
                        {activity.id} · {activity.direction}
                      </span>
                    </Td>
                    <Td className="text-[12px] text-[#4B4B4B]">
                      <span className="block truncate">{activity.dataType}</span>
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
                            onSelect: () => setSelectedActivityId(activity.id),
                          },
                        ]}
                      />
                    </Td>
                  </Tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="border-b border-[#EFEFF3] px-4 py-12 text-center"
                  >
                    <p className="text-[13px] font-semibold text-[#1E1E1E]">
                      No synchronization activity yet
                    </p>
                    <p className="mt-1 text-[12px] text-[#686868]">
                      Activity will appear here once an integration runs a sync.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </TableShell>
      </SectionCard>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SectionCard
          title="Integration Health"
          description="Connection status and success rate for each integration."
        >
          <div className="divide-y divide-[#EFEFF3]">
            {integrations.length ? (
              integrations.map((integration) => {
                const rate = integrationSuccessRate(integration, activities)
                return (
                  <button
                    key={integration.id}
                    type="button"
                    onClick={() => setSelectedIntegrationId(integration.id)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#FBFCFB]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#F3F4F6] text-[#4B4B4B]">
                      <Database size={15} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-semibold text-[#1E1E1E]">
                        {integration.name}
                      </span>
                      <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                        {integration.category} · {rate === null ? 'No runs yet' : `${rate}% success`}
                      </span>
                    </span>
                    <StatusBadge status={integration.status} />
                  </button>
                )
              })
            ) : (
              <p className="px-4 py-10 text-center text-[12px] text-[#989898]">
                No integrations connected.
              </p>
            )}
          </div>
        </SectionCard>

        <SectionCard
          title="Recent Errors"
          description="Unresolved synchronization errors and conflicts."
          actions={
            <Button
              variant="ghost"
              size="small"
              iconRight={<ArrowRight size={13} />}
              onClick={() => onOpenTab('Errors & Conflicts')}
            >
              View all
            </Button>
          }
        >
          <div className="divide-y divide-[#EFEFF3]">
            {openIssues.length ? (
              openIssues.slice(0, 5).map((issue) => (
                <button
                  key={issue.id}
                  type="button"
                  onClick={() => onOpenTab('Errors & Conflicts')}
                  className="flex w-full items-start gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#FBFCFB]"
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#FEE2E2] text-[#B91C1C]">
                    <AlertTriangle size={13} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-semibold text-[#1E1E1E]">
                      {issue.type} · {issue.recordId}
                    </span>
                    <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                      {issue.source} · {formatDateTime(issue.date)}
                    </span>
                  </span>
                  <StatusBadge status={issue.status} />
                </button>
              ))
            ) : (
              <div className="flex flex-col items-center px-4 py-10 text-center">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DCFCE7] text-[#008236]">
                  <CheckCircle2 size={17} />
                </span>
                <p className="mt-2 text-[12px] font-semibold text-[#1E1E1E]">
                  No open errors
                </p>
                <p className="mt-0.5 text-[11px] text-[#686868]">
                  All synchronization issues have been resolved.
                </p>
              </div>
            )}
          </div>
        </SectionCard>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-[12px] border border-[#EEEFF2] bg-white px-4 py-3 text-[11px] text-[#686868]">
        <span className="inline-flex items-center gap-1.5">
          <Clock3 size={13} className="text-[#989898]" />
          Last checked {latestSuccess ? formatDateTime(latestSuccess.date) : '—'}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <UserX size={13} className="text-[#989898]" />
          {failedCount} integration{failedCount === 1 ? '' : 's'} failing
        </span>
        <span className="inline-flex items-center gap-1.5">
          <AlertCircle size={13} className="text-[#989898]" />
          {openIssues.length} open error{openIssues.length === 1 ? '' : 's'}
        </span>
      </div>

      {selectedActivity ? (
        <SyncDetailsModal
          open={Boolean(selectedActivityId)}
          activity={selectedActivity}
          onClose={() => setSelectedActivityId(null)}
        />
      ) : null}

      {selectedIntegration ? (
        <IntegrationDetailsModal
          open={Boolean(selectedIntegrationId)}
          integration={selectedIntegration}
          activities={activities}
          onClose={() => setSelectedIntegrationId(null)}
        />
      ) : null}
    </div>
  )
}
