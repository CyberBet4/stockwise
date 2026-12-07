import React, { useEffect, useState } from 'react'
import { MapPin } from '../../../components/ui/icons'
import { ConfirmModal } from '../../../components/ui/ConfirmModal'
import { Select } from '../../../components/ui/Field'
import { Avatar } from '../../../components/ui/Avatar'
import { Badge } from '../../../components/ui/Badge'
import { fullName } from '../../../lib/utils'
import type { Facility, User } from '../../../types'

interface RemoveAccessModalProps {
  open: boolean
  user: User
  facilities: Facility[]
  onClose: () => void
  onRemove: (facility: string, newPrimary?: string) => void
}

export function RemoveAccessModal({
  open,
  user,
  facilities,
  onClose,
  onRemove,
}: RemoveAccessModalProps) {
  const assigned = user.primaryFacility
    ? [user.primaryFacility, ...user.additionalFacilities]
    : [...user.additionalFacilities]
  const [facilityToRemove, setFacilityToRemove] = useState('')
  const [newPrimary, setNewPrimary] = useState('')

  useEffect(() => {
    if (!open) return
    setFacilityToRemove(user.primaryFacility ?? assigned[0] ?? '')
    setNewPrimary('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, user])

  const remaining = assigned.filter((name) => name !== facilityToRemove)
  const removingPrimary = facilityToRemove === user.primaryFacility
  const canRemove =
    Boolean(facilityToRemove) && (!removingPrimary || remaining.length > 0) &&
    (!removingPrimary || Boolean(newPrimary))

  return (
    <ConfirmModal
      open={open}
      onClose={onClose}
      onConfirm={() => {
        if (!canRemove) return
        onRemove(facilityToRemove, removingPrimary ? newPrimary : undefined)
      }}
      title="Remove Facility Access?"
      message="Are you sure you want to remove this facility assignment? The user will no longer have access to this facility."
      confirmLabel="Remove Access"
      tone="danger"
      disabled={!canRemove}
    >
      <div className="w-full rounded-[10px] border border-[#E5E7EB] bg-[#FBFBFB] p-2.5 text-left">
        <div className="flex items-center gap-2.5">
          <Avatar firstName={user.firstName} lastName={user.lastName} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11.5px] font-semibold text-[#1E1E1E]">
              {fullName(user.firstName, user.lastName)}
            </p>
            <p className="truncate text-[10.5px] text-[#686868]">{user.email}</p>
          </div>
          {user.primaryFacility ? (
            <Badge tone="brand" variant="tag" icon={<MapPin size={10} />}>
              {user.primaryFacility}
            </Badge>
          ) : null}
        </div>
      </div>

      <div className="mt-3 w-full text-left">
        <label className="font-label text-[11px] font-semibold text-[#3D4F5B]">
          Facility to remove
        </label>
        <div className="mt-1.5">
          <Select
            value={facilityToRemove}
            onChange={(event) => {
              setFacilityToRemove(event.target.value)
              setNewPrimary('')
            }}
            compact
            aria-label="Facility to remove"
          >
            {assigned.map((name) => (
              <option key={name} value={name}>
                {name}
                {name === user.primaryFacility ? ' (primary)' : ''}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {removingPrimary && remaining.length > 0 ? (
        <div className="mt-3 w-full text-left">
          <label className="font-label text-[11px] font-semibold text-[#3D4F5B]">
            New primary facility <span className="text-[#DC2626]">*</span>
          </label>
          <div className="mt-1.5">
            <Select
              value={newPrimary}
              onChange={(event) => setNewPrimary(event.target.value)}
              compact
              aria-label="New primary facility"
            >
              <option value="" disabled>
                Select a replacement primary
              </option>
              {remaining.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </Select>
          </div>
          <p className="mt-1 text-[10px] leading-[1.4] text-[#686868]">
            A primary facility is required before the current primary can be removed.
          </p>
        </div>
      ) : null}

      {removingPrimary && remaining.length === 0 ? (
        <div className="mt-3 w-full rounded-[8px] border border-[#F4BCBC] bg-[#FEF2F2] px-2.5 py-2 text-left">
          <p className="text-[10.5px] leading-[1.5] text-[#B91C1C]">
            This is the user's only facility. Add another facility assignment before removing this
            primary facility.
          </p>
        </div>
      ) : null}
    </ConfirmModal>
  )
}
