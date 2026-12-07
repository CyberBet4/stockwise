import React, { useEffect, useState } from 'react'
import { RefreshCw } from '../../components/ui/icons'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { FormField, Select } from '../../components/ui/Field'
import { NoticeBanner } from '../master-data/shared'
import { SYNC_DATA_TYPES } from '../../data/integrations'
import type { IntegrationRecord, SyncDirection } from '../../types'

export interface ManualSyncValues {
  integrationId: string
  dataType: string
  direction: SyncDirection
}

interface ManualSyncModalProps {
  open: boolean
  integrations: IntegrationRecord[]
  onClose: () => void
  onQueue: (values: ManualSyncValues) => void
}

export function ManualSyncModal({
  open,
  integrations,
  onClose,
  onQueue,
}: ManualSyncModalProps) {
  const available = integrations.filter((integration) => integration.status !== 'Inactive')
  const [integrationId, setIntegrationId] = useState(available[0]?.id ?? '')
  const [dataType, setDataType] = useState<string>(SYNC_DATA_TYPES[0])
  const [direction, setDirection] = useState<SyncDirection>('Bidirectional')

  useEffect(() => {
    if (!open) return
    setIntegrationId(available[0]?.id ?? '')
    setDataType(SYNC_DATA_TYPES[0])
    setDirection('Bidirectional')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const selected = integrations.find((integration) => integration.id === integrationId)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Run Manual Sync"
      subtitle="Queue a synchronization request for a connected integration"
      width="lg"
      footer={
        <>
          <Button variant="secondary" size="compact" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="compact"
            className="flex-1"
            icon={<RefreshCw size={14} />}
            disabled={!integrationId}
            onClick={() => onQueue({ integrationId, dataType, direction })}
          >
            Queue Sync
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <NoticeBanner tone="info" title="Prototype behaviour">
          This queues a sample synchronization request. No data is sent to an external system.
        </NoticeBanner>

        <FormField label="Integration" htmlFor="manualSyncIntegration">
          <Select
            id="manualSyncIntegration"
            value={integrationId}
            onChange={(event) => setIntegrationId(event.target.value)}
          >
            {available.length ? (
              available.map((integration) => (
                <option key={integration.id} value={integration.id}>
                  {integration.name} — {integration.category}
                </option>
              ))
            ) : (
              <option value="">No active integrations available</option>
            )}
          </Select>
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Data Type" htmlFor="manualSyncDataType">
            <Select
              id="manualSyncDataType"
              value={dataType}
              onChange={(event) => setDataType(event.target.value)}
            >
              {SYNC_DATA_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Sync Direction" htmlFor="manualSyncDirection">
            <Select
              id="manualSyncDirection"
              value={direction}
              onChange={(event) => setDirection(event.target.value as SyncDirection)}
            >
              {['Inbound', 'Outbound', 'Bidirectional'].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        {selected ? (
          <div className="rounded-[12px] border border-[#EEEFF2] bg-[#FBFBFB] px-3.5 py-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#989898]">
              Selected integration
            </p>
            <p className="mt-1 text-[12.5px] font-semibold text-[#1E1E1E]">
              {selected.name} · {selected.frequency}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-[#686868]">{selected.endpoint}</p>
          </div>
        ) : null}
      </div>
    </Modal>
  )
}
