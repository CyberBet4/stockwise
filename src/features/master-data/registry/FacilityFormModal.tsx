import React, { useEffect, useMemo, useState } from 'react'
import { Building2, Check, Save } from '../../../components/ui/icons'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { FormField, Input, Select, Textarea } from '../../../components/ui/Field'
import { PhoneNumberInput } from '../../../components/forms/PhoneNumberInput'
import { FormSection } from '../shared'
import { descendantFacilityIds } from '../masterDataUtils'
import { FACILITY_TYPES } from '../../../data/masterData'
import { isValidEmail } from '../../../lib/utils'
import { isValidNigerianPhone, nationalDigits } from '../../../lib/phone'
import type {
  OrganisationRecord,
  RecordStatus,
  RegisteredFacility,
  RegisteredFacilityType,
} from '../../../types'

export interface FacilityFormValues {
  name: string
  code: string
  type: RegisteredFacilityType
  organisationId: string
  parentFacilityId: string | null
  country: string
  state: string
  lga: string
  city: string
  address: string
  contactPerson: string
  phone: string
  email: string
  description: string
  status: RecordStatus
}

interface FacilityFormModalProps {
  open: boolean
  mode: 'add' | 'edit'
  facility?: RegisteredFacility
  facilities: RegisteredFacility[]
  organisations: OrganisationRecord[]
  onClose: () => void
  onSave: (values: FacilityFormValues) => void
}

export function FacilityFormModal({
  open,
  mode,
  facility,
  facilities,
  organisations,
  onClose,
  onSave,
}: FacilityFormModalProps) {
  const [form, setForm] = useState<FacilityFormValues>({
    name: '',
    code: '',
    type: 'Hospital',
    organisationId: '',
    parentFacilityId: null,
    country: 'Nigeria',
    state: '',
    lga: '',
    city: '',
    address: '',
    contactPerson: '',
    phone: '',
    email: '',
    description: '',
    status: 'Active',
  })
  const [dirty, setDirty] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    if (facility) {
      setForm({
        name: facility.name,
        code: facility.code,
        type: facility.type,
        organisationId: facility.organisationId,
        parentFacilityId: facility.parentFacilityId,
        country: facility.country,
        state: facility.state,
        lga: facility.lga,
        city: facility.city,
        address: facility.address,
        contactPerson: facility.contactPerson,
        phone: facility.phone,
        email: facility.email,
        description: facility.description,
        status: facility.status,
      })
    } else {
      setForm({
        name: '',
        code: '',
        type: 'Hospital',
        organisationId: '',
        parentFacilityId: null,
        country: 'Nigeria',
        state: '',
        lga: '',
        city: '',
        address: '',
        contactPerson: '',
        phone: '',
        email: '',
        description: '',
        status: 'Active',
      })
    }
    setDirty(false)
    setErrors({})
  }, [open, facility])

  const set = <K extends keyof FacilityFormValues>(
    key: K,
    value: FacilityFormValues[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }))
    setDirty(true)
    setErrors((current) => {
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  const parentOptions = useMemo(() => {
    if (!facility) return facilities
    const excluded = descendantFacilityIds(facilities, facility.id)
    excluded.add(facility.id)
    return facilities.filter((entry) => !excluded.has(entry.id))
  }, [facilities, facility])

  const validate = () => {
    const next: Record<string, string> = {}
    if (!form.name.trim()) next.name = 'Facility name is required.'
    if (!form.code.trim()) next.code = 'Facility code is required.'
    else if (
      facilities.some(
        (entry) =>
          entry.id !== facility?.id &&
          entry.code.trim().toLowerCase() === form.code.trim().toLowerCase(),
      )
    ) {
      next.code = 'This facility code is already in use.'
    }
    if (!form.type) next.type = 'Select a facility type.'
    if (!form.organisationId) next.organisationId = 'Select the parent organisation.'
    if (!form.country.trim()) next.country = 'Country is required.'
    if (!form.state.trim()) next.state = 'State is required.'
    if (!form.lga.trim()) next.lga = 'Local Government Area is required.'
    if (!form.city.trim()) next.city = 'City is required.'
    if (!form.address.trim()) next.address = 'Address is required.'
    if (!form.contactPerson.trim()) next.contactPerson = 'Contact person is required.'
    if (!nationalDigits(form.phone)) {
      next.phone = 'Phone number is required.'
    } else if (!isValidNigerianPhone(form.phone)) {
      next.phone = 'Enter a valid Nigerian phone number (e.g. 803 000 0000).'
    }
    if (!form.email.trim()) next.email = 'Email address is required.'
    else if (!isValidEmail(form.email)) next.email = 'Enter a valid email address.'
    return next
  }

  const submit = () => {
    const next = validate()
    if (Object.keys(next).length) {
      setErrors(next)
      return
    }
    onSave({
      ...form,
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      country: form.country.trim(),
      state: form.state.trim(),
      lga: form.lga.trim(),
      city: form.city.trim(),
      address: form.address.trim(),
      contactPerson: form.contactPerson.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      description: form.description.trim(),
      parentFacilityId: form.parentFacilityId || null,
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Add Facility' : 'Edit Facility'}
      subtitle={
        mode === 'add'
          ? 'Register a facility or warehouse location'
          : `${facility?.code ?? ''} · Update facility registry record`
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
            {mode === 'add' ? 'Add Facility' : 'Save Changes'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <FormSection title="Facility Information">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Facility Name" htmlFor="facilityName" error={errors.name}>
              <Input
                id="facilityName"
                value={form.name}
                onChange={(event) => set('name', event.target.value)}
                placeholder="e.g. Garki Hospital"
                invalid={Boolean(errors.name)}
                autoFocus
              />
            </FormField>
            <FormField label="Facility Code" htmlFor="facilityCode" error={errors.code}>
              <Input
                id="facilityCode"
                value={form.code}
                onChange={(event) => set('code', event.target.value)}
                placeholder="e.g. FAC-HOS-017"
                invalid={Boolean(errors.code)}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Facility Type" htmlFor="facilityType" error={errors.type}>
              <Select
                id="facilityType"
                value={form.type}
                onChange={(event) =>
                  set('type', event.target.value as RegisteredFacilityType)
                }
                invalid={Boolean(errors.type)}
              >
                {FACILITY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField
              label="Parent Organisation"
              htmlFor="facilityOrganisation"
              error={errors.organisationId}
            >
              <Select
                id="facilityOrganisation"
                value={form.organisationId}
                onChange={(event) => set('organisationId', event.target.value)}
                placeholder="Select organisation"
                invalid={Boolean(errors.organisationId)}
              >
                {organisations.map((organisation) => (
                  <option key={organisation.id} value={organisation.id}>
                    {organisation.name}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <FormField
            label="Parent Facility"
            htmlFor="facilityParent"
            optional
            helper="Use this to place a clinic or store under a parent facility. Circular relationships are blocked."
          >
            <Select
              id="facilityParent"
              value={form.parentFacilityId ?? ''}
              onChange={(event) => set('parentFacilityId', event.target.value || null)}
            >
              <option value="">No parent facility</option>
              {parentOptions.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name} ({entry.code})
                </option>
              ))}
            </Select>
          </FormField>
        </FormSection>

        <FormSection title="Location Information">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Country" htmlFor="facilityCountry" error={errors.country}>
              <Input
                id="facilityCountry"
                value={form.country}
                onChange={(event) => set('country', event.target.value)}
                invalid={Boolean(errors.country)}
              />
            </FormField>
            <FormField label="State" htmlFor="facilityState" error={errors.state}>
              <Input
                id="facilityState"
                value={form.state}
                onChange={(event) => set('state', event.target.value)}
                placeholder="e.g. FCT"
                invalid={Boolean(errors.state)}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Local Government Area"
              htmlFor="facilityLga"
              error={errors.lga}
            >
              <Input
                id="facilityLga"
                value={form.lga}
                onChange={(event) => set('lga', event.target.value)}
                placeholder="e.g. Abuja Municipal"
                invalid={Boolean(errors.lga)}
              />
            </FormField>
            <FormField label="City" htmlFor="facilityCity" error={errors.city}>
              <Input
                id="facilityCity"
                value={form.city}
                onChange={(event) => set('city', event.target.value)}
                placeholder="e.g. Garki"
                invalid={Boolean(errors.city)}
              />
            </FormField>
          </div>
          <FormField label="Address" htmlFor="facilityAddress" error={errors.address}>
            <Input
              id="facilityAddress"
              value={form.address}
              onChange={(event) => set('address', event.target.value)}
              placeholder="Street address, area"
              invalid={Boolean(errors.address)}
            />
          </FormField>
        </FormSection>

        <FormSection title="Contact Information">
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Contact Person"
              htmlFor="facilityContact"
              error={errors.contactPerson}
            >
              <Input
                id="facilityContact"
                value={form.contactPerson}
                onChange={(event) => set('contactPerson', event.target.value)}
                placeholder="e.g. Dr. Amina Bello"
                invalid={Boolean(errors.contactPerson)}
              />
            </FormField>
            <FormField label="Phone Number" htmlFor="facilityPhone" error={errors.phone}>
              <PhoneNumberInput
                id="facilityPhone"
                value={form.phone}
                onChange={(value) => set('phone', value)}
                invalid={Boolean(errors.phone)}
              />
            </FormField>
          </div>
          <FormField label="Email Address" htmlFor="facilityEmail" error={errors.email}>
            <Input
              id="facilityEmail"
              type="email"
              value={form.email}
              onChange={(event) => set('email', event.target.value)}
              placeholder="e.g. facility@health.gov.ng"
              invalid={Boolean(errors.email)}
            />
          </FormField>
        </FormSection>

        <FormSection title="Additional Information">
          <FormField
            label="Description"
            htmlFor="facilityDescription"
            optional
            helper="Add service scope or operational notes for administrators."
          >
            <Textarea
              id="facilityDescription"
              value={form.description}
              onChange={(event) => set('description', event.target.value)}
              placeholder="Describe the facility and the services it provides."
              className="min-h-[74px]"
            />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Status" htmlFor="facilityStatus">
              <Select
                id="facilityStatus"
                value={form.status}
                onChange={(event) => set('status', event.target.value as RecordStatus)}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </Select>
            </FormField>
            <div className="flex items-start pt-6">
              <div className="flex h-[46px] w-full items-center gap-2 rounded-[14px] border border-[#E5E7EB] bg-[#FBFBFB] px-3.5">
                <Building2 size={14} className="shrink-0 text-[#989898]" />
                <p className="truncate text-[11px] font-medium text-[#686868]">
                  {organisations.find((org) => org.id === form.organisationId)?.name ??
                    'Select a parent organisation'}
                </p>
              </div>
            </div>
          </div>
        </FormSection>
      </div>
    </Modal>
  )
}
