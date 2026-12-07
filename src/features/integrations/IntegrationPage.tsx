import React, { useState } from 'react'
import { useToast } from '../../components/feedback/ToastProvider'
import { OverviewScreen } from './OverviewScreen'
import { ConnectedIntegrationsScreen } from './ConnectedIntegrationsScreen'
import { SyncManagementScreen } from './SyncManagementScreen'
import { OfflineSyncManagementScreen } from './OfflineSyncManagementScreen'
import { ErrorsConflictsScreen } from './ErrorsConflictsScreen'
import { DeviceManagementScreen } from './DeviceManagementScreen'
import { SyncSettingsScreen } from './SyncSettingsScreen'
import { AddIntegrationModal, type IntegrationFormValues } from './AddIntegrationModal'
import { ManualSyncModal, type ManualSyncValues } from './ManualSyncModal'
import {
  DEFAULT_SYNC_SETTINGS,
  SEED_DEVICES,
  SEED_INTEGRATIONS,
  SEED_OFFLINE_DEVICES,
  SEED_SYNC_ACTIVITIES,
  SEED_SYNC_ISSUES,
} from '../../data/integrations'
import type {
  DeviceRecord,
  IntegrationRecord,
  IntegrationTab,
  OfflineDevice,
  SyncActivity,
  SyncIssue,
  SyncSettings,
} from '../../types'

interface IntegrationPageProps {
  tab: IntegrationTab
  onTabChange: (tab: IntegrationTab) => void
}

export function IntegrationPage({ tab, onTabChange }: IntegrationPageProps) {
  const { toast } = useToast()
  const [integrations, setIntegrations] = useState<IntegrationRecord[]>(SEED_INTEGRATIONS)
  const [activities, setActivities] = useState<SyncActivity[]>(SEED_SYNC_ACTIVITIES)
  const [issues, setIssues] = useState<SyncIssue[]>(SEED_SYNC_ISSUES)
  const [offlineDevices, setOfflineDevices] = useState<OfflineDevice[]>(SEED_OFFLINE_DEVICES)
  const [devices, setDevices] = useState<DeviceRecord[]>(SEED_DEVICES)
  const [settings, setSettings] = useState<SyncSettings>(DEFAULT_SYNC_SETTINGS)

  const [addOpen, setAddOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<IntegrationRecord | null>(null)
  const [manualOpen, setManualOpen] = useState(false)

  const handleSaveIntegration = (values: IntegrationFormValues) => {
    if (editTarget) {
      setIntegrations((current) =>
        current.map((integration) =>
          integration.id === editTarget.id ? { ...integration, ...values } : integration,
        ),
      )
      toast({
        title: 'Integration updated',
        message: `${values.name} connection details were saved.`,
        tone: 'success',
      })
    } else {
      const record: IntegrationRecord = {
        ...values,
        id: `int-${Date.now()}`,
        status: 'Active',
        lastSync: null,
        connectedAt: new Date().toISOString(),
      }
      setIntegrations((current) => [record, ...current])
      toast({
        title: 'Integration added',
        message: `${values.name} is now listed. This prototype does not open a live connection.`,
        tone: 'success',
      })
    }
    setAddOpen(false)
    setEditTarget(null)
  }

  const handleToggleStatus = (integration: IntegrationRecord) => {
    const nextStatus =
      integration.status === 'Active'
        ? 'Inactive'
        : integration.status === 'Failed'
          ? 'Active'
          : 'Active'
    setIntegrations((current) =>
      current.map((item) =>
        item.id === integration.id ? { ...item, status: nextStatus } : item,
      ),
    )
    toast({
      title:
        nextStatus === 'Active'
          ? 'Integration activated'
          : 'Integration deactivated',
      message:
        nextStatus === 'Active'
          ? `${integration.name} will sync on its configured schedule.`
          : `${integration.name} will stop syncing until it is activated again.`,
      tone: 'success',
    })
  }

  const handleQueueSync = (values: ManualSyncValues) => {
    const integration = integrations.find((item) => item.id === values.integrationId)
    if (!integration) return
    const now = new Date().toISOString()
    const activity: SyncActivity = {
      id: `SYN-${String(Date.now()).slice(-6)}`,
      integrationId: integration.id,
      integrationName: integration.name,
      dataType: values.dataType,
      direction: values.direction,
      records: 0,
      date: now,
      status: 'Pending',
      duration: '—',
      message: 'Queued from the manual sync console in this prototype.',
    }
    setActivities((current) => [activity, ...current])
    setManualOpen(false)
    toast({
      title: 'Manual sync queued',
      message: `${values.dataType} for ${integration.name} was added to the queue.`,
      tone: 'success',
    })
  }

  const handleResolveIssue = (issueId: string) => {
    setIssues((current) =>
      current.map((issue) =>
        issue.id === issueId
          ? {
              ...issue,
              status: 'Resolved',
              resolution:
                'Resolved by an administrator during prototype review. No live records were changed.',
            }
          : issue,
      ),
    )
    toast({
      title: 'Issue resolved',
      message: `${issueId} was marked as resolved.`,
      tone: 'success',
    })
  }

  const handleRetryIssue = (issueId: string) => {
    setIssues((current) =>
      current.map((issue) =>
        issue.id === issueId ? { ...issue, status: 'Retrying' } : issue,
      ),
    )
    toast({
      title: 'Retry queued',
      message: `${issueId} will be retried on the next sync window.`,
      tone: 'info',
    })
  }

  const handleSyncDevice = (device: OfflineDevice) => {
    setOfflineDevices((current) =>
      current.map((item) =>
        item.id === device.id
          ? { ...item, status: 'Synced', pendingRecords: 0, lastSync: new Date().toISOString() }
          : item,
      ),
    )
    toast({
      title: 'Device synchronized',
      message: `${device.name} uploaded its pending records.`,
      tone: 'success',
    })
  }

  const handleRevokeDevice = (deviceId: string) => {
    const device = devices.find((item) => item.id === deviceId)
    setDevices((current) =>
      current.map((item) =>
        item.id === deviceId ? { ...item, status: 'Revoked' } : item,
      ),
    )
    if (device) {
      toast({
        title: 'Device access revoked',
        message: `${device.name} can no longer synchronize with StockWise.`,
        tone: 'success',
      })
    }
  }

  const handleSaveSettings = () => {
    toast({
      title: 'Sync settings saved',
      message: 'Preferences were updated for this prototype session.',
      tone: 'success',
    })
  }

  const content = () => {
    if (tab === 'Connected Integrations') {
      return (
        <ConnectedIntegrationsScreen
          integrations={integrations}
          activities={activities}
          onOpenTab={onTabChange}
          onAdd={() => setAddOpen(true)}
          onEdit={setEditTarget}
          onManualSync={() => setManualOpen(true)}
          onToggleStatus={handleToggleStatus}
        />
      )
    }
    if (tab === 'Sync Management') {
      return (
        <SyncManagementScreen
          activities={activities}
          onOpenTab={onTabChange}
          onManualSync={() => setManualOpen(true)}
        />
      )
    }
    if (tab === 'Offline Sync Management') {
      return (
        <OfflineSyncManagementScreen
          devices={offlineDevices}
          onOpenTab={onTabChange}
          onSyncDevice={handleSyncDevice}
        />
      )
    }
    if (tab === 'Errors & Conflicts') {
      return (
        <ErrorsConflictsScreen
          issues={issues}
          onOpenTab={onTabChange}
          onResolve={handleResolveIssue}
          onRetry={handleRetryIssue}
        />
      )
    }
    if (tab === 'Device Management') {
      return (
        <DeviceManagementScreen
          devices={devices}
          onOpenTab={onTabChange}
          onRevoke={handleRevokeDevice}
        />
      )
    }
    if (tab === 'Sync Settings') {
      return (
        <SyncSettingsScreen
          settings={settings}
          onOpenTab={onTabChange}
          onChange={setSettings}
          onSave={handleSaveSettings}
        />
      )
    }
    return (
      <OverviewScreen
        integrations={integrations}
        activities={activities}
        issues={issues}
        onOpenTab={onTabChange}
      />
    )
  }

  return (
    <>
      {content()}
      <AddIntegrationModal
        open={addOpen || Boolean(editTarget)}
        mode={editTarget ? 'edit' : 'add'}
        integration={editTarget ?? undefined}
        onClose={() => {
          setAddOpen(false)
          setEditTarget(null)
        }}
        onSave={handleSaveIntegration}
      />
      <ManualSyncModal
        open={manualOpen}
        integrations={integrations}
        onClose={() => setManualOpen(false)}
        onQueue={handleQueueSync}
      />
    </>
  )
}
