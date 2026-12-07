import { formatDateTime } from '../../lib/utils'
import type {
  IntegrationRecord,
  SyncActivity,
  SyncIssue,
  SyncIssueStatus,
} from '../../types'

export function formatSyncTime(value: string | null) {
  return value ? formatDateTime(value) : 'Never'
}

export function personParts(name: string) {
  const [firstName, ...rest] = name.split(' ')
  return { firstName, lastName: rest.join(' ') || ' ' }
}

export function integrationSuccessRate(
  integration: IntegrationRecord,
  activities: SyncActivity[],
) {
  const runs = activities.filter((activity) => activity.integrationId === integration.id)
  if (!runs.length) return null
  const successful = runs.filter((activity) => activity.status === 'Successful').length
  return Math.round((successful / runs.length) * 100)
}

export function issueStatusTone(status: SyncIssueStatus) {
  if (status === 'Resolved') return 'success'
  if (status === 'Retrying') return 'info'
  if (status === 'Under Review') return 'warning'
  return 'danger'
}

export function pendingIssues(issues: SyncIssue[]) {
  return issues.filter((issue) => issue.status !== 'Resolved')
}

export function latestSync(activities: SyncActivity[]) {
  return [...activities].sort((a, b) => b.date.localeCompare(a.date))[0]
}
