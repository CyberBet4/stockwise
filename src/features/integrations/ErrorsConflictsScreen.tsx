import React, { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Eye, RefreshCw } from '../../components/ui/icons'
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
import { IssueDetailsModal } from './DetailsModals'
import { formatDateTime } from '../../lib/utils'
import type { IntegrationTab, SyncIssue, SyncIssueType } from '../../types'

interface ErrorsConflictsScreenProps {
  issues: SyncIssue[]
  onOpenTab: (tab: IntegrationTab) => void
  onResolve: (issueId: string) => void
  onRetry: (issueId: string) => void
}

const STATUS_OPTIONS = ['Open', 'Under Review', 'Retrying', 'Resolved']
const TYPE_OPTIONS: SyncIssueType[] = [
  'Sync Error',
  'Failed Record',
  'Duplicate Record',
  'Data Conflict',
]
const SOURCE_OPTIONS = ['Integration', 'Device']

export function ErrorsConflictsScreen({
  issues,
  onOpenTab,
  onResolve,
  onRetry,
}: ErrorsConflictsScreenProps) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [type, setType] = useState('')
  const [sourceType, setSourceType] = useState('')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [resolvingId, setResolvingId] = useState<string | null>(null)
  const pageSize = 8

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return issues.filter((issue) => {
      const matchesQuery =
        !q ||
        issue.id.toLowerCase().includes(q) ||
        issue.recordId.toLowerCase().includes(q) ||
        issue.source.toLowerCase().includes(q)
      return (
        matchesQuery &&
        (!status || issue.status === status) &&
        (!type || issue.type === type) &&
        (!sourceType || issue.sourceType === sourceType)
      )
    })
  }, [issues, query, status, type, sourceType])

  useEffect(() => {
    setPage(1)
  }, [query, status, type, sourceType])

  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize)
  const selected = issues.find((issue) => issue.id === selectedId)
  const resolving = issues.find((issue) => issue.id === resolvingId)

  const openCount = issues.filter((issue) => issue.status === 'Open').length
  const reviewCount = issues.filter((issue) => issue.status === 'Under Review').length
  const retryingCount = issues.filter((issue) => issue.status === 'Retrying').length
  const resolvedCount = issues.filter((issue) => issue.status === 'Resolved').length

  return (
    <div className="flex flex-col gap-4">
      <IntegrationHeader
        tab="Errors & Conflicts"
        onTabChange={onOpenTab}
        actions={
          <Button
            variant="secondary"
            size="default"
            icon={<RefreshCw size={15} />}
            onClick={() => onOpenTab('Sync Management')}
          >
            Sync Management
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryCard
          label="Open Issues"
          value={openCount}
          accent="danger"
          caption="Awaiting first review"
        />
        <SummaryCard
          label="Under Review"
          value={reviewCount}
          accent="warning"
          caption="Being investigated"
        />
        <SummaryCard
          label="Retrying"
          value={retryingCount}
          accent="warning"
          caption="Automatic retry in progress"
        />
        <SummaryCard
          label="Resolved Issues"
          value={resolvedCount}
          accent="success"
          caption="Closed this period"
        />
      </div>

      <SectionCard
        title="Errors & Conflicts"
        description="Failed records, duplicate entries and data conflicts requiring attention."
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-[#EFEFF3] px-4 py-3">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search by issue, record or source"
            ariaLabel="Search errors and conflicts"
            className="w-full sm:w-[290px]"
          />
          <FilterSelect
            value={status}
            onChange={setStatus}
            options={STATUS_OPTIONS.map((value) => ({ value, label: value }))}
            placeholder="All statuses"
            ariaLabel="Filter by issue status"
            className="w-[150px]"
          />
          <FilterSelect
            value={type}
            onChange={setType}
            options={TYPE_OPTIONS.map((value) => ({ value, label: value }))}
            placeholder="All issue types"
            ariaLabel="Filter by issue type"
            className="w-[160px]"
          />
          <FilterSelect
            value={sourceType}
            onChange={setSourceType}
            options={SOURCE_OPTIONS.map((value) => ({ value, label: value }))}
            placeholder="All sources"
            ariaLabel="Filter by source type"
            className="w-[140px]"
          />
          <span className="ml-auto text-[11px] font-medium text-[#989898]">
            {filtered.length} of {issues.length} issues
          </span>
        </div>

        <TableShell className="rounded-none border-0">
          <Table>
            <thead>
              <tr>
                <Th className="w-[10%]">Issue</Th>
                <Th className="w-[16%]">Record</Th>
                <Th className="w-[19%]">Source</Th>
                <Th className="w-[15%]">Type</Th>
                <Th className="w-[8%]" align="right">
                  Affected
                </Th>
                <Th className="w-[14%]">Date</Th>
                <Th className="w-[12%]" align="center">
                  Status
                </Th>
                <Th className="w-[6%]" align="center">
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length ? (
                pageRows.map((issue) => (
                  <Tr key={issue.id}>
                    <Td className="whitespace-nowrap text-[12px] font-semibold text-[#1E1E1E]">
                      {issue.id}
                    </Td>
                    <Td>
                      <button
                        type="button"
                        onClick={() => setSelectedId(issue.id)}
                        className="block max-w-full truncate text-left text-[12.5px] font-semibold text-[#1E1E1E] hover:text-[#166534]"
                        title={issue.recordId}
                      >
                        {issue.recordId}
                      </button>
                      <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                        {issue.sourceType}
                      </span>
                    </Td>
                    <Td className="text-[12px] text-[#4B4B4B]">
                      <span className="block truncate">{issue.source}</span>
                    </Td>
                    <Td className="text-[12px] text-[#4B4B4B]">
                      <span className="block truncate">{issue.type}</span>
                    </Td>
                    <Td align="right" className="text-[12px] font-semibold text-[#1E1E1E]">
                      {issue.affectedRecords}
                    </Td>
                    <Td className="whitespace-nowrap text-[11.5px]">
                      {formatDateTime(issue.date)}
                    </Td>
                    <Td align="center">
                      <StatusBadge status={issue.status} />
                    </Td>
                    <Td align="center">
                      <ActionMenu
                        ariaLabel={`Actions for ${issue.id}`}
                        trigger={<RowActionButton onClick={() => {}} />}
                        items={[
                          {
                            label: 'View Details',
                            icon: <Eye size={15} />,
                            onSelect: () => setSelectedId(issue.id),
                          },
                          {
                            label: 'Retry Sync',
                            icon: <RefreshCw size={15} />,
                            disabled: issue.status === 'Resolved' || issue.status === 'Retrying',
                            hint:
                              issue.status === 'Resolved'
                                ? 'This issue is already resolved.'
                                : 'A retry is already queued.',
                            onSelect: () => onRetry(issue.id),
                          },
                          {
                            label: 'Resolve Issue',
                            icon: <CheckCircle2 size={15} />,
                            disabled: issue.status === 'Resolved',
                            hint: 'This issue is already resolved.',
                            onSelect: () => setResolvingId(issue.id),
                          },
                        ]}
                      />
                    </Td>
                  </Tr>
                ))
              ) : (
                <TableEmpty
                  colSpan={8}
                  title="No issues found"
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
          itemLabel="issues"
        />
      </SectionCard>

      {selected ? (
        <IssueDetailsModal
          open={Boolean(selectedId)}
          issue={selected}
          onClose={() => setSelectedId(null)}
        />
      ) : null}

      <ConfirmModal
        open={Boolean(resolvingId)}
        onClose={() => setResolvingId(null)}
        onConfirm={() => {
          if (resolvingId) onResolve(resolvingId)
          setResolvingId(null)
        }}
        title="Resolve this issue?"
        message={
          resolving
            ? `${resolving.id} (${resolving.recordId}) will be marked as resolved. This prototype records a sample resolution note.`
            : ''
        }
        confirmLabel="Mark Resolved"
        tone="success"
        icon="check"
      />
    </div>
  )
}
