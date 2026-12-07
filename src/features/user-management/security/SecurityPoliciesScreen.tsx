import React, { useEffect, useMemo, useState } from 'react'
import {
  Fingerprint,
  Info,
  KeyRound,
  RotateCcw,
  Save,
  ShieldAlert,
  TimerReset,
} from '../../../components/ui/icons'
import { UserManagementHeader } from '../UserManagementHeader'
import { Button } from '../../../components/ui/Button'
import { Input, Select, Toggle } from '../../../components/ui/Field'
import { ConfirmModal } from '../../../components/ui/ConfirmModal'
import { useToast } from '../../../components/feedback/ToastProvider'
import { DEFAULT_SECURITY_POLICIES } from '../../../data/seed'
import { formatDateTime } from '../../../lib/utils'
import type { Activity, SecurityPolicies, UserManagementTab } from '../../../types'

interface SecurityPoliciesScreenProps {
  policies: SecurityPolicies
  setPolicies: React.Dispatch<React.SetStateAction<SecurityPolicies>>
  tab: UserManagementTab
  onTabChange: (tab: UserManagementTab) => void
  onActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => void
}

export function SecurityPoliciesScreen({
  policies,
  setPolicies,
  tab,
  onTabChange,
  onActivity,
}: SecurityPoliciesScreenProps) {
  const { toast } = useToast()
  const [draft, setDraft] = useState<SecurityPolicies>(policies)
  const [modal, setModal] = useState<'save' | 'reset' | null>(null)
  const [lastSaved, setLastSaved] = useState('02 Dec 2026, 08:15')
  const [pendingTab, setPendingTab] = useState<UserManagementTab | null>(null)

  useEffect(() => {
    setDraft(policies)
  }, [policies])

  const dirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(policies),
    [draft, policies],
  )

  const update = <K extends keyof SecurityPolicies>(key: K, value: SecurityPolicies[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  const save = () => {
    setPolicies(draft)
    setLastSaved(formatDateTime(new Date().toISOString()))
    onActivity({
      user: 'Adaeze Okonkwo',
      activity: 'Security policies updated',
      module: 'Security',
      description: 'Updated the organisation security configuration.',
      ip: '102.89.34.12',
      status: 'Warning',
    })
    toast({
      title: 'Security settings saved',
      message: 'The updated policy configuration is now shown across the admin workspace.',
    })
    setModal(null)
  }

  const reset = () => {
    setDraft(DEFAULT_SECURITY_POLICIES)
    setPolicies(DEFAULT_SECURITY_POLICIES)
    setLastSaved(formatDateTime(new Date().toISOString()))
    onActivity({
      user: 'Adaeze Okonkwo',
      activity: 'Security policies updated',
      module: 'Security',
      description: 'Restored the default security configuration.',
      ip: '102.89.34.12',
      status: 'Warning',
    })
    toast({
      title: 'Policies reset',
      message: 'The default StockWise security configuration has been restored.',
    })
    setModal(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <UserManagementHeader
        tab={tab}
        onTabChange={(next) => {
          if (next === tab) return
          if (dirty) setPendingTab(next)
          else onTabChange(next)
        }}
        title="Security Policies"
        description="Review and configure account security settings for the organisation."
        actions={
          <>
            {dirty ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#A16207]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                Unsaved changes
              </span>
            ) : null}
            <Button
              variant="secondary"
              size="default"
              icon={<RotateCcw size={15} />}
              onClick={() => setModal('reset')}
            >
              Reset to Defaults
            </Button>
            <Button
              variant="primary"
              size="default"
              icon={<Save size={15} />}
              onClick={() => setModal('save')}
            >
              Save Changes
            </Button>
          </>
        }
      />

      <div className="flex items-start gap-2.5 rounded-[12px] border border-[#B7CFC0] bg-[#F0F5F2] px-3.5 py-3">
        <Info size={15} className="mt-0.5 shrink-0 text-[#166534]" />
        <div>
          <p className="text-[12px] font-semibold text-[#0C381D]">Prototype configuration</p>
          <p className="mt-0.5 text-[11px] leading-[1.5] text-[#686868]">
            These settings demonstrate the administrative configuration experience. No
            authentication or security enforcement is applied in this frontend prototype.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 items-start gap-4">
        <PolicyCard
          icon={<KeyRound size={17} />}
          title="Password Policy"
          description="Define the minimum strength requirements for user passwords."
        >
          <PolicyRow
            label="Minimum password length"
            description="The shortest password a user can set."
            control={
              <div className="flex items-center gap-2">
                <Input
                  compact
                  type="number"
                  min={6}
                  max={128}
                  value={draft.minLength}
                  onChange={(event) =>
                    update('minLength', Math.max(6, Number(event.target.value) || 6))
                  }
                  className="w-[92px]"
                  aria-label="Minimum password length"
                />
                <span className="text-[11px] text-[#989898]">characters</span>
              </div>
            }
          />
          <PolicyRow
            label="Require uppercase letters"
            description="At least one A–Z character."
            control={
              <Toggle
                checked={draft.requireUppercase}
                onChange={(value) => update('requireUppercase', value)}
                label="Require uppercase letters"
                hideLabel
              />
            }
          />
          <PolicyRow
            label="Require lowercase letters"
            description="At least one a–z character."
            control={
              <Toggle
                checked={draft.requireLowercase}
                onChange={(value) => update('requireLowercase', value)}
                label="Require lowercase letters"
                hideLabel
              />
            }
          />
          <PolicyRow
            label="Require numbers"
            description="At least one numeric character."
            control={
              <Toggle
                checked={draft.requireNumbers}
                onChange={(value) => update('requireNumbers', value)}
                label="Require numbers"
                hideLabel
              />
            }
          />
          <PolicyRow
            label="Require special characters"
            description="At least one symbol, such as ! or #."
            control={
              <Toggle
                checked={draft.requireSymbols}
                onChange={(value) => update('requireSymbols', value)}
                label="Require special characters"
                hideLabel
              />
            }
          />
          <PolicyRow
            label="Password expiration"
            description="How often users must choose a new password."
            control={
              <Select
                compact
                value={draft.passwordExpiry}
                onChange={(event) => update('passwordExpiry', event.target.value)}
                className="w-[140px]"
                aria-label="Password expiration"
              >
                {['Never', '30 days', '60 days', '90 days', '180 days'].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </Select>
            }
          />
        </PolicyCard>

        <div className="flex flex-col gap-4">
          <PolicyCard
            icon={<Fingerprint size={17} />}
            title="Authentication"
            description="Control how users verify their identity when signing in."
          >
            <PolicyRow
              label="Multi-factor authentication"
              description="Choose who must complete a second verification step."
              control={
                <Select
                  compact
                  value={draft.mfaRequirement}
                  onChange={(event) => update('mfaRequirement', event.target.value)}
                  className="w-[210px]"
                  aria-label="Multi-factor authentication requirement"
                >
                  {[
                    'Disabled',
                    'Optional',
                    'Required for administrators',
                    'Required for all users',
                  ].map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </Select>
              }
            />
            <PolicyRow
              label="New device verification"
              description="Send an email verification code when a user signs in from a new device."
              control={
                <Toggle
                  checked={draft.loginVerification}
                  onChange={(value) => update('loginVerification', value)}
                  label="New device verification"
                hideLabel
                />
              }
            />
          </PolicyCard>

          <PolicyCard
            icon={<TimerReset size={17} />}
            title="Session Management"
            description="Limit how long sessions remain active and how many can run at once."
          >
            <PolicyRow
              label="Session timeout"
              description="Sign users out after a period of inactivity."
              control={
                <Select
                  compact
                  value={draft.sessionTimeout}
                  onChange={(event) => update('sessionTimeout', event.target.value)}
                  className="w-[140px]"
                  aria-label="Session timeout"
                >
                  {['15 minutes', '30 minutes', '60 minutes', '120 minutes'].map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </Select>
              }
            />
            <PolicyRow
              label="Maximum concurrent sessions"
              description="The number of active devices allowed per user."
              control={
                <div className="flex items-center gap-2">
                  <Input
                    compact
                    type="number"
                    min={1}
                    max={10}
                    value={draft.maxSessions}
                    onChange={(event) =>
                      update('maxSessions', Math.max(1, Number(event.target.value) || 1))
                    }
                    className="w-[92px]"
                    aria-label="Maximum concurrent sessions"
                  />
                  <span className="text-[11px] text-[#989898]">sessions</span>
                </div>
              }
            />
          </PolicyCard>
        </div>

        <PolicyCard
          icon={<ShieldAlert size={17} />}
          title="Account Protection"
          description="Define how repeated failed sign-in attempts are handled."
        >
          <PolicyRow
            label="Maximum failed login attempts"
            description="Lock the account after this many consecutive failures."
            control={
              <div className="flex items-center gap-2">
                <Input
                  compact
                  type="number"
                  min={3}
                  max={10}
                  value={draft.maxFailedAttempts}
                  onChange={(event) =>
                    update('maxFailedAttempts', Math.max(3, Number(event.target.value) || 3))
                  }
                  className="w-[92px]"
                  aria-label="Maximum failed login attempts"
                />
                <span className="text-[11px] text-[#989898]">attempts</span>
              </div>
            }
          />
          <PolicyRow
            label="Account lockout duration"
            description="How long an account remains locked after too many failures."
            control={
              <Select
                compact
                value={draft.lockoutDuration}
                onChange={(event) => update('lockoutDuration', event.target.value)}
                className="w-[190px]"
                aria-label="Account lockout duration"
              >
                {[
                  '15 minutes',
                  '30 minutes',
                  '1 hour',
                  '24 hours',
                  'Until administrator unlocks',
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </Select>
            }
          />
        </PolicyCard>

        <div className="flex flex-col justify-between rounded-[16px] border border-[#EEEFF2] bg-white p-4">
          <div>
            <p className="text-[13px] font-semibold text-[#1E1E1E]">Configuration summary</p>
            <p className="mt-1 text-[11.5px] leading-[1.55] text-[#686868]">
              Passwords require a minimum of {draft.minLength} characters
              {draft.requireUppercase ? ', an uppercase letter' : ''}
              {draft.requireLowercase ? ', a lowercase letter' : ''}
              {draft.requireNumbers ? ', a number' : ''}
              {draft.requireSymbols ? ', and a special character' : ''}. MFA is set to{' '}
              <span className="font-semibold text-[#4B4B4B]">{draft.mfaRequirement.toLowerCase()}</span>.
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-[#EFEFF3] pt-3">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#989898]">
                Last saved
              </p>
              <p className="mt-1 text-[11.5px] font-medium text-[#4B4B4B]">{lastSaved}</p>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={modal === 'save'}
        onClose={() => setModal(null)}
        onConfirm={save}
        title="Save Security Changes?"
        message="You are about to update StockWise security settings. These changes may affect how users sign in and access their accounts."
        confirmLabel="Confirm Changes"
        tone="success"
        icon="check"
      />

      <ConfirmModal
        open={modal === 'reset'}
        onClose={() => setModal(null)}
        onConfirm={reset}
        title="Reset Security Policies?"
        message="Are you sure you want to restore the default security configuration?"
        confirmLabel="Reset Policies"
        tone="danger"
        icon="reset"
      />

      <ConfirmModal
        open={Boolean(pendingTab)}
        onClose={() => setPendingTab(null)}
        onConfirm={() => {
          const next = pendingTab
          setPendingTab(null)
          if (next) onTabChange(next)
        }}
        title="Discard Security Changes?"
        message="You have unsaved changes to the security configuration. Leaving this screen now will discard those changes."
        confirmLabel="Discard Changes"
        tone="danger"
      />
    </div>
  )
}

function PolicyCard({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-[16px] border border-[#EEEFF2] bg-white">
      <div className="flex items-start gap-3 border-b border-[#EFEFF3] px-4 py-3.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#E8F0EB] text-[#166534]">
          {icon}
        </span>
        <div>
          <h2 className="text-[14px] font-semibold text-[#1E1E1E]">{title}</h2>
          <p className="mt-0.5 text-[11.5px] leading-[1.45] text-[#686868]">{description}</p>
        </div>
      </div>
      <div className="divide-y divide-[#EFEFF3]">{children}</div>
    </section>
  )
}

function PolicyRow({
  label,
  description,
  control,
}: {
  label: string
  description: string
  control: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-5 px-4 py-3">
      <div className="min-w-0">
        <p className="text-[12.5px] font-medium leading-[1.4] text-[#1E1E1E]">{label}</p>
        <p className="mt-0.5 text-[10.5px] leading-[1.45] text-[#686868]">{description}</p>
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  )
}
