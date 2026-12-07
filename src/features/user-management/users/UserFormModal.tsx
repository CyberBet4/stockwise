import React, { useEffect, useMemo, useState } from 'react'
import { MailCheck, Save, Search, Send, X } from '../../../components/ui/icons'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { Checkbox, FormField, Input, Select } from '../../../components/ui/Field'
import { PhoneNumberInput } from '../../../components/forms/PhoneNumberInput'
import {
  FacilitySearchEmptyState,
  SearchableFacilitySelect,
} from '../../../components/forms/SearchableFacilitySelect'
import { StatusBadge } from '../../../components/ui/Badge'
import { cn, isValidEmail } from '../../../lib/utils'
import { isValidNigerianPhone, nationalDigits } from '../../../lib/phone'
import type { Facility, Role, User } from '../../../types'

export interface UserFormValues {
  firstName: string
  lastName: string
  email: string
  phone: string
  roleId: string
  primaryFacility: string
  additionalFacilities: string[]
}

interface UserFormModalProps {
  open: boolean
  mode: 'add' | 'edit'
  user?: User
  users: User[]
  roles: Role[]
  facilities: Facility[]
  onClose: () => void
  onSave: (values: UserFormValues) => void
}

const emptyValues: UserFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  roleId: '',
  primaryFacility: '',
  additionalFacilities: [],
}

export function UserFormModal({
  open,
  mode,
  user,
  users,
  roles,
  facilities,
  onClose,
  onSave,
}: UserFormModalProps) {
  const [values, setValues] = useState<UserFormValues>(emptyValues)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [dirty, setDirty] = useState(false)
  const [facilitySearch, setFacilitySearch] = useState('')

  useEffect(() => {
    if (!open) return
    setValues(
      user
        ? {
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone,
            roleId: user.roleId,
            primaryFacility: user.primaryFacility ?? '',
            additionalFacilities: [...user.additionalFacilities],
          }
        : { ...emptyValues, additionalFacilities: [] },
    )
    setErrors({})
    setDirty(false)
    setFacilitySearch('')
  }, [open, user])

  const availableAdditional = useMemo(
    () =>
      facilities.filter(
        (facility) =>
          facility.name !== values.primaryFacility &&
          facility.name.toLowerCase().includes(facilitySearch.trim().toLowerCase()),
      ),
    [facilities, values.primaryFacility, facilitySearch],
  )

  const set = <K extends keyof UserFormValues>(key: K, value: UserFormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => {
      const next = { ...current }
      delete next[key]
      return next
    })
    setDirty(true)
  }

  const toggleAdditional = (name: string) => {
    setValues((current) => ({
      ...current,
      additionalFacilities: current.additionalFacilities.includes(name)
        ? current.additionalFacilities.filter((item) => item !== name)
        : [...current.additionalFacilities, name],
    }))
    setDirty(true)
  }

  const handlePrimaryChange = (name: string) => {
    setValues((current) => ({
      ...current,
      primaryFacility: name,
      additionalFacilities: current.additionalFacilities.filter((item) => item !== name),
    }))
    setErrors((current) => {
      const next = { ...current }
      delete next.primaryFacility
      return next
    })
    setDirty(true)
  }

  const validate = () => {
    const next: Record<string, string> = {}
    if (!values.firstName.trim()) next.firstName = 'First name is required.'
    if (!values.lastName.trim()) next.lastName = 'Last name is required.'
    if (!values.email.trim()) next.email = 'Email address is required.'
    else if (!isValidEmail(values.email)) next.email = 'Enter a valid email address.'
    else if (
      users.some(
        (item) =>
          item.id !== user?.id &&
          item.email.toLowerCase() === values.email.trim().toLowerCase(),
      )
    ) {
      next.email = 'A user with this email address already exists.'
    }
    if (!nationalDigits(values.phone)) {
      next.phone = 'Phone number is required.'
    } else if (!isValidNigerianPhone(values.phone)) {
      next.phone = 'Enter a valid Nigerian phone number (e.g. 803 000 0000).'
    }
    if (!values.roleId) next.roleId = 'Select a role.'
    if (!values.primaryFacility) next.primaryFacility = 'Select a primary facility.'
    return next
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    onSave({
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim().toLowerCase(),
      phone: values.phone.trim(),
      roleId: values.roleId,
      primaryFacility: values.primaryFacility,
      additionalFacilities: values.additionalFacilities,
    })
  }

  const title = mode === 'add' ? 'Add User' : 'Edit User'

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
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
            icon={mode === 'add' ? <Send size={14} /> : <Save size={14} />}
            onClick={() => {
              const form = document.getElementById('user-form') as HTMLFormElement | null
              form?.requestSubmit()
            }}
          >
            {mode === 'add' ? 'Send Invitation' : 'Save Changes'}
          </Button>
        </>
      }
    >
      <form id="user-form" onSubmit={submit} className="flex flex-col gap-4" noValidate>
        {mode === 'add' ? (
          <div className="flex items-start gap-2.5 rounded-[12px] border border-[#B7CFC0] bg-[#F0F5F2] p-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-white text-[#166534] shadow-[0_0_0_1px_#E5E7EB]">
              <MailCheck size={16} />
            </span>
            <div>
              <p className="text-[12px] font-semibold text-[#0C381D]">Invitation-based access</p>
              <p className="mt-0.5 text-[11px] leading-[1.5] text-[#686868]">
                The user receives an email invitation and creates their own password. Administrators
                never set or view user passwords.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[#E5E7EB] bg-[#FBFBFB] px-3 py-2.5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#989898]">
                Current account status
              </p>
              <p className="mt-1 text-[11.5px] text-[#686868]">
                Status is controlled from the user actions menu.
              </p>
            </div>
            {user ? <StatusBadge status={user.status} /> : null}
          </div>
        )}

        <div className="grid grid-cols-2 gap-x-4 gap-y-4">
          <FormField label="First Name" htmlFor="firstName" error={errors.firstName}>
            <Input
              id="firstName"
              value={values.firstName}
              onChange={(event) => set('firstName', event.target.value)}
              placeholder="e.g. Adaeze"
              invalid={Boolean(errors.firstName)}
              autoFocus
            />
          </FormField>
          <FormField label="Last Name" htmlFor="lastName" error={errors.lastName}>
            <Input
              id="lastName"
              value={values.lastName}
              onChange={(event) => set('lastName', event.target.value)}
              placeholder="e.g. Okonkwo"
              invalid={Boolean(errors.lastName)}
            />
          </FormField>
          <FormField label="Email Address" htmlFor="email" error={errors.email}>
            <Input
              id="email"
              type="email"
              value={values.email}
              onChange={(event) => set('email', event.target.value)}
              placeholder="name@organisation.com"
              invalid={Boolean(errors.email)}
            />
          </FormField>
          <FormField label="Phone Number" htmlFor="phone" error={errors.phone}>
            <PhoneNumberInput
              id="phone"
              value={values.phone}
              onChange={(value) => set('phone', value)}
              invalid={Boolean(errors.phone)}
            />
          </FormField>
          <FormField label="Role" htmlFor="role" error={errors.roleId}>
            <Select
              id="role"
              value={values.roleId}
              onChange={(event) => set('roleId', event.target.value)}
              invalid={Boolean(errors.roleId)}
            >
              <option value="" disabled>
                Select a role
              </option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Primary Facility" htmlFor="primaryFacility" error={errors.primaryFacility}>
            <SearchableFacilitySelect
              facilities={facilities}
              value={values.primaryFacility}
              onChange={handlePrimaryChange}
              invalid={Boolean(errors.primaryFacility)}
              ariaLabel="Select primary facility"
            />
          </FormField>
        </div>

        <FormField
          label="Additional Facility Access"
          optional
          helper="Additional facilities let this user work across more than one location. Their role permissions apply at every assigned facility."
        >
          <div className="rounded-[12px] border border-[#E5E7EB] bg-white">
            <div className="border-b border-[#EFEFF3] p-2">
              <div className="relative">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#989898]"
                />
                <input
                  value={facilitySearch}
                  onChange={(event) => setFacilitySearch(event.target.value)}
                  placeholder="Search facilities"
                  aria-label="Search additional facilities"
                  className="h-8 w-full rounded-[8px] border border-transparent bg-[#F7F7F7] pl-8 pr-2 text-[11.5px] font-medium text-[#1E1E1E] placeholder:text-[#B9B9B9] focus:border-[#097031] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
            <div className="sw-scroll grid max-h-[132px] grid-cols-2 gap-x-4 gap-y-2 overflow-y-auto p-3">
              {availableAdditional.length ? (
                availableAdditional.map((facility) => (
                  <Checkbox
                    key={facility.id}
                    checked={values.additionalFacilities.includes(facility.name)}
                    onChange={() => toggleAdditional(facility.name)}
                    label={facility.name}
                    description={facility.type}
                  />
                ))
              ) : (
                <p className="col-span-2 py-2 text-center text-[11px] text-[#989898]">
                  {values.primaryFacility
                    ? 'No other facilities match your search.'
                    : 'Select a primary facility first.'}
                </p>
              )}
            </div>
          </div>
          {values.additionalFacilities.length ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {values.additionalFacilities.map((name) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-1 rounded-[6px] bg-[#F3F4F6] px-2 py-1 text-[10.5px] font-medium text-[#4B4B4B]"
                >
                  {name}
                  <button
                    type="button"
                    aria-label={`Remove ${name}`}
                    onClick={() => toggleAdditional(name)}
                    className="text-[#989898] hover:text-[#4B4B4B]"
                  >
                    <X size={11} />
                  </button>
                </span>
              ))}
            </div>
          ) : null}
        </FormField>
      </form>
    </Modal>
  )
}
