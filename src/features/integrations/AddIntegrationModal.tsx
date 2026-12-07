import React, { useEffect, useState } from 'react'
import { Check, Save } from '../../components/ui/icons'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { FormField, Input, Select, Textarea } from '../../components/ui/Field'
import { FormSection } from '../master-data/shared'
import {
  INTEGRATION_CATEGORIES,
  type IntegrationCategory,
  type IntegrationRecord,
} from '../../types'
import { SYNC_FREQUENCIES } from '../../data/integrations'

export interface IntegrationFormValues {
  name: string
  category: IntegrationCategory
  provider: string
  description: string
  endpoint: string
  frequency: string
  owner: string
}

interface AddIntegrationModalProps {
  open: boolean
  mode: 'add' | 'edit'
  integration?: IntegrationRecord
  onClose: () => void
  onSave: (values: IntegrationFormValues) => void
}

interface FormState {
  name: string
  category: string
  provider: string
  description: string
  endpoint: string
  frequency: string
  owner: string
}

const blank: FormState = {
  name: '',
  category: 'ERP Systems',
  provider: '',
  description: '',
  endpoint: '',
  frequency: 'Every 15 minutes',
  owner: 'Adaeze Okonkwo',
}

export function AddIntegrationModal({
  open,
  mode,
  integration,
  onClose,
  onSave,
}: AddIntegrationModalProps) {
  const [form, setForm] = useState<FormState>(blank)
  const [dirty, setDirty] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    setForm(
      integration
        ? {
            name: integration.name,
            category: integration.category,
            provider: integration.provider,
            description: integration.description,
            endpoint: integration.endpoint,
            frequency: integration.frequency,
            owner: integration.owner,
          }
        : blank,
    )
    setDirty(false)
    setErrors({})
  }, [open, integration])

  const set = (key: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [key]: value }))
    setDirty(true)
    setErrors((current) => {
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  const validate = () => {
    const next: Record<string, string> = {}
    if (!form.name.trim()) next.name = 'Integration name is required.'
    if (!form.provider.trim()) next.provider = 'Provider name is required.'
    if (!form.endpoint.trim()) next.endpoint = 'Endpoint URL is required.'
    else if (!/^https?:\/\//i.test(form.endpoint.trim())) {
      next.endpoint = 'Enter a valid URL starting with http:// or https://.'
    }
    return next
  }

  const submit = () => {
    const next = validate()
    if (Object.keys(next).length) {
      setErrors(next)
      return
    }
    onSave({
      name: form.name.trim(),
      category: form.category as IntegrationCategory,
      provider: form.provider.trim(),
      description: form.description.trim(),
      endpoint: form.endpoint.trim(),
      frequency: form.frequency,
      owner: form.owner,
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Add Integration' : 'Edit Integration'}
      subtitle={
        mode === 'add'
          ? 'Connect an external system to StockWise'
          : `${integration?.name ?? ''} · Update connection details`
      }
      width="xl"
      dirty={dirty}
      footer={
        <>
          <Button variant="secondary" size="compact" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="compact"
            className="flex-1"
            icon={mode === 'add' ? <Check size={14} /> : <Save size={14} />}
            onClick={submit}
          >
            {mode === 'add' ? 'Add Integration' : 'Save Changes'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <FormSection title="Integration Details">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Integration Name" htmlFor="integrationName" error={errors.name}>
              <Input
                id="integrationName"
                value={form.name}
                onChange={(event) => set('name', event.target.value)}
                placeholder="e.g. SAP Business One"
                invalid={Boolean(errors.name)}
                autoFocus
              />
            </FormField>
            <FormField label="Integration Category" htmlFor="integrationCategory">
              <Select
                id="integrationCategory"
                value={form.category}
                onChange={(event) => set('category', event.target.value)}
              >
                {INTEGRATION_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Provider" htmlFor="integrationProvider" error={errors.provider}>
              <Input
                id="integrationProvider"
                value={form.provider}
                onChange={(event) => set('provider', event.target.value)}
                placeholder="e.g. SAP"
                invalid={Boolean(errors.provider)}
              />
            </FormField>
            <FormField label="Integration Owner" htmlFor="integrationOwner">
              <Select
                id="integrationOwner"
                value={form.owner}
                onChange={(event) => set('owner', event.target.value)}
              >
                {[
                  'Adaeze Okonkwo',
                  'Emeka Okafor',
                  'Fatima Bello',
                  'Ibrahim Musa',
                  'Chioma Eze',
                  'Tunde Adebayo',
                ].map((owner) => (
                  <option key={owner} value={owner}>
                    {owner}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
          <FormField
            label="Description"
            htmlFor="integrationDescription"
            optional
            helper="Describe what data this system exchanges with StockWise."
          >
            <Textarea
              id="integrationDescription"
              value={form.description}
              onChange={(event) => set('description', event.target.value)}
              placeholder="e.g. Supplier catalogue, price lists and purchase orders."
              className="min-h-[72px]"
            />
          </FormField>
        </FormSection>

        <FormSection title="Connection">
          <FormField
            label="Endpoint URL"
            htmlFor="integrationEndpoint"
            error={errors.endpoint}
            helper="The base URL StockWise uses to reach this system."
          >
            <Input
              id="integrationEndpoint"
              value={form.endpoint}
              onChange={(event) => set('endpoint', event.target.value)}
              placeholder="https://api.example.com/v1"
              invalid={Boolean(errors.endpoint)}
            />
          </FormField>
          <FormField label="Sync Frequency" htmlFor="integrationFrequency">
            <Select
              id="integrationFrequency"
              value={form.frequency}
              onChange={(event) => set('frequency', event.target.value)}
            >
              {SYNC_FREQUENCIES.map((frequency) => (
                <option key={frequency} value={frequency}>
                  {frequency}
                </option>
              ))}
            </Select>
          </FormField>
        </FormSection>

        <p className="text-[10.5px] leading-[1.5] text-[#989898]">
          This prototype stores the connection details locally. No credentials are transmitted
          and no live connection is created.
        </p>
      </div>
    </Modal>
  )
}
