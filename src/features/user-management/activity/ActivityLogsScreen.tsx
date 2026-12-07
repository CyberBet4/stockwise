import React, { useEffect, useMemo, useState } from 'react'
import {
  Activity as ActivityIcon,
  CalendarDays,
  CheckCircle2,
  Eye,
  UserRound,
  Users,
} from '../../../components/ui/icons'
import { UserManagementHeader } from '../UserManagementHeader'
import { SummaryCard } from '../../../components/layout/PageHeader'
import { Avatar } from '../../../components/ui/Avatar'
import { StatusBadge } from '../../../components/ui/Badge'
import { SearchInput } from '../../../components/ui/Field'
import { ActionMenu } from '../../../components/ui/ActionMenu'
import { FilterSelector } from '../../../components/filters/FilterSelector'
import { FilterToolbar } from '../../../components/filters/FilterToolbar'
import { AppliedFilterChip } from '../../../components/filters/AppliedFilterChip'
import { DateFilterPanel } from '../../../components/filters/DateFilterPanel'
import type { FilterCategoryConfig } from '../../../components/filters/types'
import { Table, TableEmpty, TableShell, Td, Th, Tr, RowActionButton } from '../../../components/tables/Table'
import { Pagination } from '../../../components/tables/Pagination'
import { formatDateTime, fullName } from '../../../lib/utils'
import type { Activity, User, UserManagementTab } from '../../../types'
import { ACTIVITY_TYPES } from '../../../data/seed'
import { ActivityDetailsModal } from './ActivityDetailsModal'

interface ActivityLogsScreenProps {
  activities: Activity[]
  users: User[]
  tab: UserManagementTab
  onTabChange: (tab: UserManagementTab) => void
}

const NOW = new Date('2026-12-02T23:59:59')
const DAY = 24 * 60 * 60 * 1000

const DATE_LABELS: Record<string, string> = {
  today: 'Today',
  yesterday: 'Yesterday',
  '7': 'Last 7 days',
  '30': 'Last 30 days',
  custom: 'Custom Date Range',
}

const DATE_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: 'custom', label: 'Custom Date Range' },
]

function shortDate(value: string) {
  if (!value) return ''
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function ActivityLogsScreen({
  activities,
  users,
  tab,
  onTabChange,
}: ActivityLogsScreenProps) {
  const [query, setQuery] = useState('')
  const [userFilters, setUserFilters] = useState<string[]>([])
  const [activityFilters, setActivityFilters] = useState<string[]>([])
  const [datePreset, setDatePreset] = useState('')
  const [customFrom, setCustomFrom] = useState('')
  const [customTo, setCustomTo] = useState('')
  const [statusFilters, setStatusFilters] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const userOptions = useMemo(() => {
    const names = Array.from(new Set(activities.map((activity) => activity.user))).sort()
    return names.map((name) => {
      const match = users.find((user) => fullName(user.firstName, user.lastName) === name)
      const parts = name.split(' ')
      return {
        value: name,
        label: name,
        description: match?.email ?? (name === 'Unknown user' ? 'Unidentified account' : ''),
        initials:
          name === 'Unknown user'
            ? '?'
            : `${parts[0]?.charAt(0) ?? ''}${parts[1]?.charAt(0) ?? ''}`.toUpperCase(),
      }
    })
  }, [activities, users])

  const activityOptions = useMemo(
    () =>
      Array.from(
        new Set([...ACTIVITY_TYPES, ...activities.map((activity) => activity.activity)]),
      ).map((name) => ({ value: name, label: name })),
    [activities],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return activities
      .filter((activity) => {
        const matchesQuery =
          !q ||
          activity.user.toLowerCase().includes(q) ||
          activity.activity.toLowerCase().includes(q) ||
          activity.description.toLowerCase().includes(q) ||
          activity.ip.includes(q)
        const matchesUser =
          userFilters.length === 0 || userFilters.includes(activity.user)
        const matchesActivity =
          activityFilters.length === 0 || activityFilters.includes(activity.activity)
        const matchesStatus =
          statusFilters.length === 0 || statusFilters.includes(activity.status)

        let matchesDate = true
        if (datePreset) {
          const time = new Date(activity.timestamp).getTime()
          if (datePreset === 'today') {
            matchesDate = activity.timestamp.startsWith('2026-12-02')
          } else if (datePreset === 'yesterday') {
            matchesDate = activity.timestamp.startsWith('2026-12-01')
          } else if (datePreset === '7') {
            matchesDate = time >= NOW.getTime() - 7 * DAY
          } else if (datePreset === '30') {
            matchesDate = time >= NOW.getTime() - 30 * DAY
          } else if (datePreset === 'custom') {
            if (!customFrom || !customTo) {
              matchesDate = true
            } else {
              const start = new Date(`${customFrom}T00:00:00`).getTime()
              const end = new Date(`${customTo}T23:59:59`).getTime()
              matchesDate = time >= start && time <= end
            }
          }
        }

        return matchesQuery && matchesUser && matchesActivity && matchesStatus && matchesDate
      })
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  }, [
    activities,
    query,
    userFilters,
    activityFilters,
    statusFilters,
    datePreset,
    customFrom,
    customTo,
  ])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  useEffect(() => {
    if (page > pageCount) setPage(pageCount)
  }, [page, pageCount])
  useEffect(() => {
    setPage(1)
  }, [
    query,
    userFilters,
    activityFilters,
    statusFilters,
    datePreset,
    customFrom,
    customTo,
    pageSize,
  ])

  const pageActivities = filtered.slice((page - 1) * pageSize, page * pageSize)
  const selected = activities.find((activity) => activity.id === selectedId)

  const successfulLogins = activities.filter(
    (activity) => activity.activity === 'User logged in' && activity.status === 'Success',
  ).length
  const failedLogins = activities.filter(
    (activity) => activity.activity === 'Failed login attempt',
  ).length
  const adminChanges = activities.filter((activity) =>
    ['User Management', 'Facility Access', 'Security'].includes(activity.module),
  ).length

  const toggleFilter = (category: string, value: string) => {
    const toggle = (current: string[]) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    if (category === 'user') setUserFilters(toggle)
    if (category === 'activity') setActivityFilters(toggle)
    if (category === 'status') setStatusFilters(toggle)
  }

  const clearDateFilter = () => {
    setDatePreset('')
    setCustomFrom('')
    setCustomTo('')
  }

  const appliedFilters = [
    ...userFilters.map((value) => ({
      category: 'user',
      categoryLabel: 'User',
      value,
      valueLabel: value,
    })),
    ...activityFilters.map((value) => ({
      category: 'activity',
      categoryLabel: 'Activity',
      value,
      valueLabel: value,
    })),
    ...(datePreset
      ? [
          {
            category: 'date',
            categoryLabel: 'Date',
            value: datePreset,
            valueLabel:
              datePreset === 'custom'
                ? `${shortDate(customFrom)} – ${shortDate(customTo)}`
                : DATE_LABELS[datePreset],
          },
        ]
      : []),
    ...statusFilters.map((value) => ({
      category: 'status',
      categoryLabel: 'Status',
      value,
      valueLabel: value,
    })),
  ]

  const filterCategories: FilterCategoryConfig[] = [
    {
      value: 'user',
      label: 'User',
      icon: <Users size={15} />,
      options: userOptions,
      display: 'user',
      searchable: true,
      searchPlaceholder: 'Search by name or email',
      emptyMessage: 'No users found.',
      panelWidth: 320,
    },
    {
      value: 'activity',
      label: 'Activity',
      icon: <ActivityIcon size={15} />,
      options: activityOptions,
      display: 'text',
      panelWidth: 300,
    },
    {
      value: 'date',
      label: 'Date',
      icon: <CalendarDays size={15} />,
      options: DATE_OPTIONS,
      display: 'text',
      panelWidth: 310,
    },
    {
      value: 'status',
      label: 'Status',
      icon: <CheckCircle2 size={15} />,
      options: [
        { value: 'Success', label: 'Success', tone: 'success' as const },
        { value: 'Failed', label: 'Failed', tone: 'danger' as const },
        { value: 'Warning', label: 'Warning', tone: 'warning' as const },
      ],
      display: 'status',
      panelWidth: 245,
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <UserManagementHeader
        tab={tab}
        onTabChange={onTabChange}
        title="Activity Logs"
        description="Monitor user activity and important account, permission and facility access changes."
      />

      <div className="grid grid-cols-4 gap-3">
        <SummaryCard label="Total Activities" value={activities.length} caption="Last 30 days" />
        <SummaryCard
          label="Successful Logins"
          value={successfulLogins}
          accent="success"
          caption="Verified sign-ins"
        />
        <SummaryCard
          label="Failed Login Attempts"
          value={failedLogins}
          accent="danger"
          caption="Review unusual activity"
        />
        <SummaryCard
          label="Administrative Changes"
          value={adminChanges}
          accent="warning"
          caption="Users, roles and access"
        />
      </div>

      <FilterToolbar
        search={
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search activity, user or IP"
            ariaLabel="Search activity logs"
            className="w-[280px] shrink-0"
          />
        }
        chips={appliedFilters.map((filter) => (
          <AppliedFilterChip
            key={`${filter.category}-${filter.value}`}
            category={filter.category}
            categoryLabel={filter.categoryLabel}
            valueLabel={filter.valueLabel}
            onRemove={() => {
              if (filter.category === 'date') clearDateFilter()
              else toggleFilter(filter.category, filter.value)
            }}
          />
        ))}
        filter={
          <FilterSelector
            categories={filterCategories}
            selections={{
              user: userFilters,
              activity: activityFilters,
              date: datePreset ? [datePreset] : [],
              status: statusFilters,
            }}
            onToggle={toggleFilter}
            ariaLabel="Filter activity logs"
            renderPanel={(category, { close }) =>
              category.value === 'date' ? (
                <DateFilterPanel
                  value={datePreset}
                  from={customFrom}
                  to={customTo}
                  onApply={(preset, from, to) => {
                    setDatePreset(preset)
                    setCustomFrom(from ?? '')
                    setCustomTo(to ?? '')
                  }}
                  onClose={close}
                />
              ) : undefined
            }
          />
        }
      />

      <TableShell>
        <Table>
          <thead>
            <tr>
              <Th className="w-[14%]">Date &amp; Time</Th>
              <Th className="w-[17%]">User</Th>
              <Th className="w-[16%]">Activity</Th>
              <Th className="w-[12%]">Module</Th>
              <Th className="w-[17%]">Description</Th>
              <Th className="w-[10%]">IP Address</Th>
              <Th className="w-[10%]" align="center">
                Status
              </Th>
              <Th className="w-[4%]" align="center">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {pageActivities.length ? (
              pageActivities.map((activity) => {
                const [firstName, ...rest] = activity.user.split(' ')
                const lastName = rest.join(' ') || ' '
                const unknown = activity.user === 'Unknown user'
                return (
                  <Tr key={activity.id}>
                    <Td className="whitespace-nowrap text-[11.5px]">
                      {formatDateTime(activity.timestamp)}
                    </Td>
                    <Td>
                      <div className="flex min-w-0 items-center gap-2">
                        {unknown ? (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6] text-[#989898]">
                            <UserRound size={12} />
                          </span>
                        ) : (
                          <Avatar firstName={firstName} lastName={lastName} size="sm" />
                        )}
                        <span className="truncate text-[12px] font-medium text-[#4B4B4B]">
                          {activity.user}
                        </span>
                      </div>
                    </Td>
                    <Td className="text-[12px] font-semibold text-[#1E1E1E]">
                      <span className="block truncate" title={activity.activity}>
                        {activity.activity}
                      </span>
                    </Td>
                    <Td>
                      <span className="inline-flex whitespace-nowrap rounded-[5px] bg-[#F3F4F6] px-1.5 py-1 text-[10px] font-medium text-[#4B4B4B]">
                        {activity.module}
                      </span>
                    </Td>
                    <Td className="text-[11.5px] text-[#686868]">
                      <span className="block truncate" title={activity.description}>
                        {activity.description}
                      </span>
                    </Td>
                    <Td className="whitespace-nowrap text-[11.5px] text-[#686868]">
                      {activity.ip}
                    </Td>
                    <Td align="center">
                      <StatusBadge status={activity.status} />
                    </Td>
                    <Td align="center">
                      <ActionMenu
                        ariaLabel={`Actions for ${activity.activity}`}
                        trigger={<RowActionButton onClick={() => {}} />}
                        items={[
                          {
                            label: 'View Details',
                            icon: <Eye size={15} />,
                            onSelect: () => setSelectedId(activity.id),
                          },
                        ]}
                      />
                    </Td>
                  </Tr>
                )
              })
            ) : (
              <TableEmpty
                colSpan={8}
                title="No activity matches your filters"
                description="Try a different user, activity type or date range."
              />
            )}
          </tbody>
        </Table>
        <Pagination
          page={page}
          pageSize={pageSize}
          total={filtered.length}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          itemLabel="activities"
        />
      </TableShell>

      {selected ? (
        <ActivityDetailsModal
          open={Boolean(selectedId)}
          activity={selected}
          onClose={() => setSelectedId(null)}
        />
      ) : null}
    </div>
  )
}
