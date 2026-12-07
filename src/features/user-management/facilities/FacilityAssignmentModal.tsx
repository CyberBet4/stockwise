import React, { useEffect, useMemo, useState } from 'react'
import { Search, X } from '../../../components/ui/icons'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { Avatar } from '../../../components/ui/Avatar'
import { Badge } from '../../../components/ui/Badge'
import { Checkbox, FormField, Select } from '../../../components/ui/Field'
import { SearchableUserSelect } from '../../../components/forms/SearchableUserSelect'
import { fullName } from '../../../lib/utils'
import type { Facility, Role, User } from '../../../types'

interface FacilityAssignmentModalProps {
  open: boolean
  mode: 'assign' | 'edit'
  user?: User
  users: User[]
  roles: Role[]
  facilities: Facility[]
  onClose: () => void
  onSave: (userId: string, primary: string, additional: string[]) => void
}

export function FacilityAssignmentModal({
  open,
  mode,
  user,
  users,
  roles,
  facilities,
  onClose,
  onSave,
}: FacilityAssignmentModalProps) {
  const [userId, setUserId] = useState('')
  const [primary, setPrimary] = useState('')
  const [additional, setAdditional] = useState<string[]>([])
  const [search, setSearch] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    if (!open) return
    const starting = mode === 'edit' ? user : undefined
    setUserId(starting?.id ?? '')
    setPrimary(starting?.primaryFacility ?? '')
    setAdditional(starting ? [...starting.additionalFacilities] : [])
    setSearch('')
    setErrors({})
    setDirty(false)
  }, [open, mode, user])

  const selectedUser = users.find((item) => item.id === userId)
  const selectedRole = selectedUser
    ? roles.find((role) => role.id === selectedUser.roleId)
    : undefined

  const available = useMemo(
    () =>
      facilities.filter(
        (facility) =>
          facility.name !== primary &&
          (facility.name.toLowerCase().includes(search.trim().toLowerCase()) ||
            facility.type.toLowerCase().includes(search.trim().toLowerCase())),
      ),
    [facilities, primary, search],
  )

  const chooseUser = (id: string) => {
    setUserId(id)
    const nextUser = users.find((item) => item.id === id)
    setPrimary(nextUser?.primaryFacility ?? '')
    setAdditional(nextUser ? [...nextUser.additionalFacilities] : [])
    setErrors({})
    setDirty(true)
  }

  const choosePrimary = (value: string) => {
    setPrimary(value)
    setAdditional((current) => current.filter((item) => item !== value))
    setErrors((current) => {
      const next = { ...current }
      delete next.primary
      return next
    })
    setDirty(true)
  }

  const toggle = (name: string) => {
    setAdditional((current) =>
      current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name],
    )
    setDirty(true)
  }

  const submit = () => {
    const next: Record<string, string> = {}
    if (!userId) next.user = 'Select a user.'
    if (!primary) next.primary = 'Select a primary facility.'
    if (Object.keys(next).length) {
      setErrors(next)
      return
    }
    onSave(userId, primary, additional)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'assign' ? 'Assign Facility Access' : 'Edit Facility Assignment'}
      subtitle={
        selectedUser
          ? `${fullName(selectedUser.firstName, selectedUser.lastName)} · ${selectedRole?.name ?? 'No role'}`
          : 'Set the primary facility and any additional access'
      }
      width="lg"
      dirty={dirty}
      footer={
        <>
          <Button variant="secondary" size="compact" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="compact" className="flex-1" onClick={submit}>
            {mode === 'assign' ? 'Save Assignment' : 'Save Changes'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <FormField label="Select User" error={errors.user}>
          <SearchableUserSelect
            users={users}
            value={userId}
            onChange={chooseUser}
            invalid={Boolean(errors.user)}
            ariaLabel="Select User"
          />
        </FormField>

        {selectedUser ? (
          <div className="flex items-center gap-3 rounded-[12px] border border-[#E5E7EB] bg-[#FBFBFB] p-3">
            <Avatar
              firstName={selectedUser.firstName}
              lastName={selectedUser.lastName}
              size="md"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] font-semibold text-[#1E1E1E]">
                {fullName(selectedUser.firstName, selectedUser.lastName)}
              </p>
              <p className="truncate text-[11px] text-[#686868]">
                {selectedRole?.name ?? 'No role'} · {selectedUser.email}
              </p>
            </div>
            {selectedUser.primaryFacility ? (
              <Badge tone="brand" variant="tag">
                Currently assigned
              </Badge>
            ) : (
              <Badge tone="warning" variant="tag">
                No access
              </Badge>
            )}
          </div>
        ) : null}

        <FormField
          label="Primary Facility"
          htmlFor="assignmentPrimary"
          error={errors.primary}
          helper="The primary facility is the user's default working location."
        >
          <Select
            id="assignmentPrimary"
            value={primary}
            onChange={(event) => choosePrimary(event.target.value)}
            invalid={Boolean(errors.primary)}
          >
            <option value="" disabled>
              Select a primary facility
            </option>
            {facilities.map((facility) => (
              <option key={facility.id} value={facility.name}>
                {facility.name}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField
          label="Additional Facilities"
          optional
          helper="Additional facilities are optional. The user's role permissions apply at every assigned facility."
        >
          <div className="rounded-[12px] border border-[#E5E7EB] bg-white">
            <div className="border-b border-[#EFEFF3] p-2">
              <div className="relative">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#989898]"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search facilities"
                  aria-label="Search additional facilities"
                  className="h-8 w-full rounded-[8px] border border-transparent bg-[#F7F7F7] pl-8 pr-2 text-[11.5px] font-medium text-[#1E1E1E] placeholder:text-[#B9B9B9] focus:border-[#097031] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
            <div className="sw-scroll grid max-h-[140px] grid-cols-2 gap-x-4 gap-y-2 overflow-y-auto p-3">
              {available.length ? (
                available.map((facility) => (
                  <Checkbox
                    key={facility.id}
                    checked={additional.includes(facility.name)}
                    onChange={() => toggle(facility.name)}
                    label={facility.name}
                    description={facility.type}
                  />
                ))
              ) : (
                <p className="col-span-2 py-2 text-center text-[11px] text-[#989898]">
                  No other facilities match your search.
                </p>
              )}
            </div>
          </div>
        </FormField>

        {additional.length ? (
          <div className="flex flex-wrap gap-1.5">
            {additional.map((name) => (
              <span
                key={name}
                className="inline-flex items-center gap-1 rounded-[6px] bg-[#F3F4F6] px-2 py-1 text-[10.5px] font-medium text-[#4B4B4B]"
              >
                {name}
                <button
                  type="button"
                  aria-label={`Remove ${name}`}
                  onClick={() => toggle(name)}
                  className="text-[#989898] hover:text-[#4B4B4B]"
                >
                  <X size={11} />
                </button>
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </Modal>
  )
}
