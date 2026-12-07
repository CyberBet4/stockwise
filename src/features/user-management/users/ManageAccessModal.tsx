import React, { useEffect, useMemo, useState } from 'react'
import { Building2, Check, MapPin, Search, Star, X } from '../../../components/ui/icons'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { Avatar } from '../../../components/ui/Avatar'
import { Badge } from '../../../components/ui/Badge'
import { cn, fullName } from '../../../lib/utils'
import type { Facility, Role, User } from '../../../types'

interface ManageAccessModalProps {
  open: boolean
  user: User
  role?: Role
  facilities: Facility[]
  onClose: () => void
  onSave: (primary: string, additional: string[]) => void
}

export function ManageAccessModal({
  open,
  user,
  role,
  facilities,
  onClose,
  onSave,
}: ManageAccessModalProps) {
  const [selected, setSelected] = useState<string[]>([])
  const [primary, setPrimary] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    if (!open) return
    setSelected(
      user.primaryFacility
        ? [user.primaryFacility, ...user.additionalFacilities]
        : [...user.additionalFacilities],
    )
    setPrimary(user.primaryFacility)
    setSearch('')
    setError('')
    setDirty(false)
  }, [open, user])

  const filteredFacilities = useMemo(
    () =>
      facilities.filter(
        (facility) =>
          facility.name.toLowerCase().includes(search.trim().toLowerCase()) ||
          facility.type.toLowerCase().includes(search.trim().toLowerCase()),
      ),
    [facilities, search],
  )

  const orderedSelected = useMemo(() => {
    const list = facilities.filter((facility) => selected.includes(facility.name))
    return [...list].sort((a, b) => {
      if (a.name === primary) return -1
      if (b.name === primary) return 1
      return a.name.localeCompare(b.name)
    })
  }, [facilities, selected, primary])

  const toggle = (name: string) => {
    setError('')
    setDirty(true)
    if (selected.includes(name)) {
      if (selected.length === 1) {
        setError('A user must have at least one facility. Add another facility before removing this one.')
        return
      }
      const remaining = selected.filter((item) => item !== name)
      setSelected(remaining)
      if (primary === name) setPrimary(remaining[0] ?? null)
    } else {
      setSelected((current) => [...current, name])
      if (!primary) setPrimary(name)
    }
  }

  const save = () => {
    if (!selected.length) {
      setError('Select at least one facility for this user.')
      return
    }
    if (!primary || !selected.includes(primary)) {
      setError('Select a primary facility.')
      return
    }
    onSave(
      primary,
      selected.filter((item) => item !== primary),
    )
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Manage User Access"
      subtitle={`${fullName(user.firstName, user.lastName)} · ${role?.name ?? 'No role'}`}
      width="xl"
      dirty={dirty}
      footer={
        <>
          <Button variant="secondary" size="compact" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="compact" className="flex-1" onClick={save}>
            Save Access
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3 rounded-[12px] border border-[#E5E7EB] bg-[#FBFBFB] p-3">
          <Avatar firstName={user.firstName} lastName={user.lastName} size="md" />
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] font-semibold text-[#1E1E1E]">
              {fullName(user.firstName, user.lastName)}
            </p>
            <p className="truncate text-[11px] text-[#686868]">
              {user.email} · {role?.name ?? 'No role'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#989898]">
              Assigned
            </p>
            <p className="text-[12px] font-semibold text-[#1E1E1E]">{selected.length} facilities</p>
          </div>
        </div>

        {error ? (
          <div className="rounded-[10px] border border-[#F4BCBC] bg-[#FEF2F2] px-3 py-2 text-[11.5px] font-medium text-[#B91C1C]">
            {error}
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-4">
          <div className="min-w-0 rounded-[12px] border border-[#E5E7EB] bg-white">
            <div className="border-b border-[#EFEFF3] px-3 py-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#686868]">
                Available facilities
              </p>
            </div>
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
                  aria-label="Search available facilities"
                  className="h-8 w-full rounded-[8px] border border-transparent bg-[#F7F7F7] pl-8 pr-2 text-[11.5px] font-medium text-[#1E1E1E] placeholder:text-[#B9B9B9] focus:border-[#097031] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
            <div className="sw-scroll max-h-[248px] overflow-y-auto p-1.5">
              {filteredFacilities.map((facility) => {
                const checked = selected.includes(facility.name)
                return (
                  <button
                    key={facility.id}
                    type="button"
                    onClick={() => toggle(facility.name)}
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-[8px] px-2 py-2 text-left transition-colors hover:bg-[#F7F7F7]',
                      checked && 'bg-[#FAFCFA]',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-[4px] border',
                        checked
                          ? 'border-[#166534] bg-[#166534] text-white'
                          : 'border-[#D0D2D6] bg-white',
                      )}
                    >
                      {checked ? <Check size={10} strokeWidth={3} /> : null}
                    </span>
                    <Building2 size={14} className="shrink-0 text-[#989898]" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11.5px] font-medium text-[#1E1E1E]">
                        {facility.name}
                      </span>
                      <span className="block truncate text-[10px] text-[#989898]">
                        {facility.type}
                      </span>
                    </span>
                    {primary === facility.name ? (
                      <Badge tone="brand" variant="tag">
                        Primary
                      </Badge>
                    ) : null}
                  </button>
                )
              })}
              {!filteredFacilities.length ? (
                <p className="px-2 py-6 text-center text-[11px] text-[#989898]">
                  No facilities match your search.
                </p>
              ) : null}
            </div>
          </div>

          <div className="min-w-0 rounded-[12px] border border-[#E5E7EB] bg-white">
            <div className="flex items-center justify-between border-b border-[#EFEFF3] px-3 py-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#686868]">
                Assigned facilities
              </p>
              <span className="text-[10.5px] text-[#989898]">{selected.length} selected</span>
            </div>
            <div className="sw-scroll max-h-[296px] overflow-y-auto p-1.5">
              {orderedSelected.map((facility) => {
                const isPrimary = facility.name === primary
                return (
                  <div
                    key={facility.id}
                    className={cn(
                      'mb-1 flex items-center gap-2 rounded-[8px] border px-2 py-2 last:mb-0',
                      isPrimary
                        ? 'border-[#B7CFC0] bg-[#F0F5F2]'
                        : 'border-[#EFEFF3] bg-white',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                        isPrimary ? 'bg-[#166534] text-white' : 'bg-[#F3F4F6] text-[#686868]',
                      )}
                    >
                      {isPrimary ? <Star size={13} /> : <MapPin size={13} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] font-medium text-[#1E1E1E]">
                        {facility.name}
                      </p>
                      <p className="truncate text-[10px] text-[#989898]">
                        {isPrimary ? 'Primary facility' : facility.type}
                      </p>
                    </div>
                    {!isPrimary ? (
                      <button
                        type="button"
                        onClick={() => {
                          setPrimary(facility.name)
                          setError('')
                          setDirty(true)
                        }}
                        className="shrink-0 rounded-[6px] px-1.5 py-1 text-[10px] font-semibold text-[#166534] hover:bg-white"
                      >
                        Make primary
                      </button>
                    ) : (
                      <Badge tone="success" variant="tag">
                        Primary
                      </Badge>
                    )}
                    <button
                      type="button"
                      aria-label={`Remove ${facility.name}`}
                      onClick={() => toggle(facility.name)}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] text-[#989898] hover:bg-white hover:text-[#B91C1C]"
                    >
                      <X size={13} />
                    </button>
                  </div>
                )
              })}
              {!orderedSelected.length ? (
                <p className="px-2 py-8 text-center text-[11px] text-[#989898]">
                  No facilities assigned yet. Select a facility from the left.
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-[10px] border border-[#E5E7EB] bg-[#FBFBFB] px-3 py-2.5">
          <Star size={13} className="mt-0.5 shrink-0 text-[#989898]" />
          <p className="text-[10.5px] leading-[1.5] text-[#686868]">
            The primary facility is removed only after another assigned facility is promoted.
            Role permissions apply at every facility listed here.
          </p>
        </div>
      </div>
    </Modal>
  )
}
