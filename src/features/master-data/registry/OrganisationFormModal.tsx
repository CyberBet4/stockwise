import React, { useEffect, useState } from 'react'
import { Building2, Check, Save } from '../../../components/ui/icons'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { FormField, Input, Select, Textarea } from '../../../components/ui/Field'
import { PhoneNumberInput } from '../../../components/forms/PhoneNumberInput'
import { FormSection } from '../shared'
import { ORGANISATION_TYPES } from '../../../data/masterData'
import { isValidEmail } from '../../../lib/utils'
import { isValidNigerianPhone, nationalDigits } from '../../../lib/phone'
import type {
  OrganisationRecord,
  OrganisationType,
} from '../../../types'

export interface OrganisationFormValues {
  name: string
  code: string
  type: OrganisationType
  location: string
  contactPerson: string
  phone: string
  email: string
  description: string
}

interface OrganisationFormModalProps {
  open: boolean
  mode: 'add' | 'edit'
  organisation?: OrganisationRecord
  organisations: OrganisationRecord[]
  onClose: () => void
  onSave: (values: OrganisationFormValues) => void
}

export function OrganisationFormModal({
  open,
  mode,
  organisation,
  organisations,
  onClose,
  onSave,
}: OrganisationFormModalProps) {
  const [form, setForm] = useState<OrganisationFormValues>({
    name: '',
    code: '',
    type: 'State Health Ministry',
    location: '',
    contactPerson: '',
    phone: '',
    email: '',
    description: '',
  })
  const [dirty, setDirty] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    setForm(
      organisation
        ? {
            name: organisation.name,
            code: organisation.code,
            type: organisation.type,
            location: organisation.location,
            contactPerson: organisation.contactPerson,
            phone: organisation.phone,
            email: organisation.email,
            description: organisation.description,
          }
        : {
            name: '',
            code: '',
            type: 'State Health Ministry',
            location: '',
            contactPerson: '',
            phone: '',
            email: '',
            description: '',
          },
    )
    setDirty(false)
    setErrors({})
  }, [open, organisation])

  const set = <K extends keyof OrganisationFormValues>(
    key: K,
    value: OrganisationFormValues[K],
  ) => {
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
    if (!form.name.trim()) next.name = 'Organisation name is required.'
    if (!form.code.trim()) next.code = 'Organisation code is required.'
    else if (
      organisations.some(
        (entry) =>
          entry.id !== organisation?.id &&
          entry.code.trim().toLowerCase() === form.code.trim().toLowerCase(),
      )
    ) {
      next.code = 'This organisation code is already in use.'
    }
    if (!form.location.trim()) next.location = 'Location is required.'
    if (!form.contactPerson.trim()) next.contactPerson = 'Contact person is required.'
    if (!nationalDigits(form.phone)) {
      next.phone = 'Phone number is required.'
    } else if (!isValidNigerianPhone(form.phone)) {
      next.phone = 'Enter a valid Nigerian phone number (e.g. 803 000 0000).'
    }
    if (!form.email.trim()) next.email = 'Email address is required.'
    else if (!isValidEmail(form.email)) next.email = 'Enter a valid email address.'
    if (!form.description.trim()) next.description = 'A short description is required.'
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
      code: form.code.trim().toUpperCase(),
      type: form.type,
      location: form.location.trim(),
      contactPerson: form.contactPerson.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      description: form.description.trim(),
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Add Organisation' : 'Edit Organisation'}
      subtitle={
        mode === 'add'
          ? 'Register an organisation that owns facilities'
          : `${organisation?.code ?? ''} · Update organisation details`
      }
      width="lg"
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
            {mode === 'add' ? 'Add Organisation' : 'Save Changes'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <FormSection title="Organisation Information">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Organisation Name" htmlFor="orgName" error={errors.name}>
              <Input
                id="orgName"
                value={form.name}
                onChange={(event) => set('name', event.target.value)}
                placeholder="e.g. FCT State Ministry of Health"
                invalid={Boolean(errors.name)}
                autoFocus
              />
            </FormField>
            <FormField label="Organisation Code" htmlFor="orgCode" error={errors.code}>
              <Input
                id="orgCode"
                value={form.code}
                onChange={(event) => set('code', event.target.value)}
                placeholder="e.g. ORG-FCT-001"
                invalid={Boolean(errors.code)}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Organisation Type" htmlFor="orgType">
              <Select
                id="orgType"
                value={form.type}
                onChange={(event) =>
                  set('type', event.target.value as OrganisationType)
                }
              >
                {ORGANISATION_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Location" htmlFor="orgLocation" error={errors.location}>
              <Input
                id="orgLocation"
                value={form.location}
                onChange={(event) => set('location', event.target.value)}
                placeholder="e.g. Abuja, FCT"
                invalid={Boolean(errors.location)}
              />
            </FormField>
          </div>
        </FormSection>

        <FormSection title="Contact Information">
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Contact Person"
              htmlFor="orgContact"
              error={errors.contactPerson}
            >
              <Input
                id="orgContact"
                value={form.contactPerson}
                onChange={(event) => set('contactPerson', event.target.value)}
                placeholder="e.g. Dr. Halima Suleiman"
                invalid={Boolean(errors.contactPerson)}
              />
            </FormField>
            <FormField label="Phone Number" htmlFor="orgPhone" error={errors.phone}>
              <PhoneNumberInput
                id="orgPhone"
                value={form.phone}
                onChange={(value) => set('phone', value)}
                invalid={Boolean(errors.phone)}
              />
            </FormField>
          </div>
          <FormField label="Email Address" htmlFor="orgEmail" error={errors.email}>
            <Input
              id="orgEmail"
              type="email"
              value={form.email}
              onChange={(event) => set('email', event.target.value)}
              placeholder="e.g. health@fct.gov.ng"
              invalid={Boolean(errors.email)}
            />
          </FormField>
        </FormSection>

        <FormSection title="Additional Information">
          <FormField
            label="Description"
            htmlFor="orgDescription"
            error={errors.description}
            helper="Describe the organisation's role in the health supply chain."
          >
            <Textarea
              id="orgDescription"
              value={form.description}
              onChange={(event) => set('description', event.target.value)}
              placeholder="Describe the organisation's responsibilities."
              invalid={Boolean(errors.description)}
              className="min-h-[82px]"
            />
          </FormField>
          <div className="flex items-start gap-2.5 rounded-[12px] border border-[#E5E7EB] bg-[#FBFBFB] p-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#E8F0EB] text-[#166534]">
              <Building2 size={15} />
            </span>
            <p className="text-[11px] leading-[1.55] text-[#686868]">
              Organisations own facilities. Facilities are registered separately and linked to
              one parent organisation in the Facility Registry.
            </p>
          </div>
        </FormSection>
      </div>
    </Modal>
  )
}
