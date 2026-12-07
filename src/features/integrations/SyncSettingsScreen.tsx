import React from 'react'
import {
  Bell,
  Check,
  Globe,
  RefreshCw,
  Save,
  ShieldAlert,
} from '../../components/ui/icons'
import { IntegrationHeader } from './IntegrationHeader'
import { Button } from '../../components/ui/Button'
import { Select, Toggle } from '../../components/ui/Field'
import { SettingCard, SettingRow } from './shared'
import { NoticeBanner } from '../master-data/shared'
import { OFFLINE_ACTIVITIES, SYNC_FREQUENCIES } from '../../data/integrations'
import type { IntegrationTab, SyncSettings } from '../../types'

interface SyncSettingsScreenProps {
  settings: SyncSettings
  onOpenTab: (tab: IntegrationTab) => void
  onChange: (settings: SyncSettings) => void
  onSave: () => void
}

export function SyncSettingsScreen({
  settings,
  onOpenTab,
  onChange,
  onSave,
}: SyncSettingsScreenProps) {
  const update = <K extends keyof SyncSettings>(key: K, value: SyncSettings[K]) => {
    onChange({ ...settings, [key]: value })
  }

  const toggleActivity = (activity: string) => {
    const active = settings.offlineActivities.includes(activity)
    update(
      'offlineActivities',
      active
        ? settings.offlineActivities.filter((item) => item !== activity)
        : [...settings.offlineActivities, activity],
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <IntegrationHeader
        tab="Sync Settings"
        onTabChange={onOpenTab}
        actions={
          <Button variant="primary" size="default" icon={<Save size={15} />} onClick={onSave}>
            Save Changes
          </Button>
        }
      />

      <NoticeBanner tone="info" title="Prototype settings">
        These preferences are stored locally in this prototype. No external synchronization
        schedule is created and no data leaves the browser.
      </NoticeBanner>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SettingCard
          icon={<RefreshCw size={16} />}
          title="Synchronization"
          description="Control when StockWise exchanges data with connected systems."
        >
          <SettingRow
            label="Automatic synchronization"
            description="Run scheduled syncs in the background for all active integrations."
            control={
              <Toggle
                checked={settings.automaticSync}
                onChange={(checked) => update('automaticSync', checked)}
                label="Automatic synchronization"
                hideLabel
              />
            }
          />
          <SettingRow
            label="Sync frequency"
            description="How often scheduled synchronization runs when automatic sync is on."
            control={
              <Select
                compact
                value={settings.syncFrequency}
                onChange={(event) => update('syncFrequency', event.target.value)}
                aria-label="Sync frequency"
                className="w-[170px]"
                disabled={!settings.automaticSync}
              >
                {SYNC_FREQUENCIES.map((frequency) => (
                  <option key={frequency} value={frequency}>
                    {frequency}
                  </option>
                ))}
              </Select>
            }
          />
          <SettingRow
            label="Manual sync"
            description="Allow administrators to queue synchronization runs on demand."
            control={
              <Toggle
                checked={settings.manualSyncAvailable}
                onChange={(checked) => update('manualSyncAvailable', checked)}
                label="Manual sync"
                hideLabel
              />
            }
          />
        </SettingCard>

        <SettingCard
          icon={<Globe size={16} />}
          title="Offline Access"
          description="Choose what field teams can capture while working without connectivity."
        >
          <SettingRow
            label="Enable offline access"
            description="Cache reference data on devices and queue records for later upload."
            control={
              <Toggle
                checked={settings.offlineAccess}
                onChange={(checked) => update('offlineAccess', checked)}
                label="Enable offline access"
                hideLabel
              />
            }
          />
          <div className="px-4 py-3">
            <p className="text-[12.5px] font-medium text-[#1E1E1E]">Offline activities</p>
            <p className="mt-0.5 text-[10.5px] leading-[1.45] text-[#686868]">
              The record types device users can create while offline.
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
              {OFFLINE_ACTIVITIES.map((activity) => {
                const checked = settings.offlineActivities.includes(activity)
                return (
                  <label
                    key={activity}
                    className={`flex cursor-pointer items-center gap-2 rounded-[8px] border px-2.5 py-2 text-[11.5px] font-medium transition-colors ${
                      checked
                        ? 'border-[#B7CFC0] bg-[#F0F5F2] text-[#145C2F]'
                        : 'border-[#E5E7EB] bg-white text-[#4B4B4B]'
                    } ${!settings.offlineAccess ? 'cursor-not-allowed opacity-55' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!settings.offlineAccess}
                      onChange={() => toggleActivity(activity)}
                      className="sr-only"
                    />
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border ${
                        checked
                          ? 'border-[#166534] bg-[#166534] text-white'
                          : 'border-[#C9CDD3] bg-white text-transparent'
                      }`}
                    >
                      <Check size={11} strokeWidth={2.6} />
                    </span>
                    <span className="truncate">{activity}</span>
                  </label>
                )
              })}
            </div>
          </div>
        </SettingCard>

        <SettingCard
          icon={<Bell size={16} />}
          title="Notifications"
          description="Choose which synchronization events notify administrators."
        >
          <SettingRow
            label="Successful synchronization"
            description="Notify when a scheduled or manual sync completes successfully."
            control={
              <Toggle
                checked={settings.notifySuccess}
                onChange={(checked) => update('notifySuccess', checked)}
                label="Successful synchronization notifications"
                hideLabel
              />
            }
          />
          <SettingRow
            label="Failed synchronization"
            description="Notify when a sync fails or an integration becomes unreachable."
            control={
              <Toggle
                checked={settings.notifyFailure}
                onChange={(checked) => update('notifyFailure', checked)}
                label="Failed synchronization notifications"
                hideLabel
              />
            }
          />
          <SettingRow
            label="Offline device alerts"
            description="Notify when a device stays offline with pending records."
            control={
              <Toggle
                checked={settings.notifyOfflineDevice}
                onChange={(checked) => update('notifyOfflineDevice', checked)}
                label="Offline device notifications"
                hideLabel
              />
            }
          />
        </SettingCard>

        <SettingCard
          icon={<ShieldAlert size={16} />}
          title="Data & Security"
          description="How records are handled during connection interruptions."
        >
          <div className="px-4 py-3">
            <p className="text-[12.5px] font-medium text-[#1E1E1E]">Conflict handling</p>
            <p className="mt-0.5 text-[10.5px] leading-[1.45] text-[#686868]">
              Conflicting records are held for manual review in Errors &amp; Conflicts before
              they are applied.
            </p>
          </div>
          <div className="px-4 py-3">
            <p className="text-[12.5px] font-medium text-[#1E1E1E]">Retry policy</p>
            <p className="mt-0.5 text-[10.5px] leading-[1.45] text-[#686868]">
              Failed uploads retry automatically three times before an issue is opened.
            </p>
          </div>
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <div className="min-w-0">
              <p className="text-[12.5px] font-medium text-[#1E1E1E]">Review errors</p>
              <p className="mt-0.5 text-[10.5px] leading-[1.45] text-[#686868]">
                Open the error and conflict queue.
              </p>
            </div>
            <Button
              variant="secondary"
              size="small"
              icon={<Globe size={13} />}
              onClick={() => onOpenTab('Errors & Conflicts')}
            >
              Review
            </Button>
          </div>
        </SettingCard>
      </div>
    </div>
  )
}
