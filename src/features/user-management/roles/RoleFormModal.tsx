import React, { useEffect, useMemo, useState } from 'react'
import { Check, Lock, Minus, Save, ShieldCheck } from '../../../components/ui/icons'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { FormField, Input, Textarea } from '../../../components/ui/Field'
import { Badge } from '../../../components/ui/Badge'
import { cn } from '../../../lib/utils'
import {
  PERMISSION_ACTIONS,
  PERMISSION_MODULES,
  type PermissionAction,
  type PermissionModule,
  type Permissions,
  type Role,
} from '../../../types'

export interface RoleFormValues {
  name: string
  description: string
  permissions: Permissions
}

interface RoleFormModalProps {
  open: boolean
  mode: 'create' | 'edit'
  role?: Role
  roles: Role[]
  assignedCount: number
  onClose: () => void
  onSave: (values: RoleFormValues) => void
}

const actionLabels: Record<PermissionAction, string> = {
  view: 'View',
  create: 'Create',
  edit: 'Edit',
  approve: 'Approve',
  delete: 'Delete',
  manage: 'Manage',
}

const blankPermissions = (): Permissions =>
  Object.fromEntries(PERMISSION_MODULES.map((module) => [module, []])) as unknown as Permissions

const clonePermissions = (permissions: Permissions): Permissions =>
  Object.fromEntries(
    PERMISSION_MODULES.map((module) => [module, [...permissions[module]]]),
  ) as Permissions

export function RoleFormModal({
  open,
  mode,
  role,
  roles,
  assignedCount,
  onClose,
  onSave,
}: RoleFormModalProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [permissions, setPermissions] = useState<Permissions>(blankPermissions)
  const [dirty, setDirty] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const locked = mode === 'edit' && role?.type === 'System Role'

  useEffect(() => {
    if (!open) return
    setName(role?.name ?? '')
    setDescription(role?.description ?? '')
    setPermissions(role ? clonePermissions(role.permissions) : blankPermissions())
    setDirty(false)
    setErrors({})
  }, [open, role, mode])

  const totalSelected = useMemo(
    () => Object.values(permissions).reduce((sum, actions) => sum + actions.length, 0),
    [permissions],
  )
  const totalPermissions = PERMISSION_MODULES.length * PERMISSION_ACTIONS.length

  const toggleAction = (module: PermissionModule, action: PermissionAction) => {
    if (locked) return
    setPermissions((current) => {
      const actions = current[module]
      const next = actions.includes(action)
        ? actions.filter((item) => item !== action)
        : [...actions, action]
      return { ...current, [module]: next }
    })
    setDirty(true)
    setErrors((current) => {
      const next = { ...current }
      delete next.permissions
      return next
    })
  }

  const toggleModule = (module: PermissionModule) => {
    if (locked) return
    setPermissions((current) => ({
      ...current,
      [module]:
        current[module].length === PERMISSION_ACTIONS.length ? [] : [...PERMISSION_ACTIONS],
    }))
    setDirty(true)
    setErrors((current) => {
      const next = { ...current }
      delete next.permissions
      return next
    })
  }

  const toggleAll = () => {
    if (locked) return
    const allSelected = totalSelected === totalPermissions
    setPermissions(
      allSelected
        ? blankPermissions()
        : (Object.fromEntries(
            PERMISSION_MODULES.map((module) => [module, [...PERMISSION_ACTIONS]]),
          ) as Permissions),
    )
    setDirty(true)
    setErrors((current) => {
      const next = { ...current }
      delete next.permissions
      return next
    })
  }

  const validate = () => {
    const next: Record<string, string> = {}
    if (!locked && !name.trim()) next.name = 'Role name is required.'
    else if (
      !locked &&
      roles.some(
        (item) =>
          item.id !== role?.id &&
          item.name.trim().toLowerCase() === name.trim().toLowerCase(),
      )
    ) {
      next.name = 'A role with this name already exists.'
    }
    if (!description.trim()) next.description = 'Description is required.'
    if (!locked && totalSelected === 0) {
      next.permissions = 'Select at least one permission for this role.'
    }
    return next
  }

  const submit = () => {
    const nextErrors = validate()
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }
    onSave({
      name: locked ? role!.name : name.trim(),
      description: description.trim(),
      permissions: locked ? role!.permissions : permissions,
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'create' ? 'Create Role' : 'Edit Role'}
      subtitle={
        mode === 'edit'
          ? `${role?.type ?? 'Custom Role'} · ${assignedCount} ${assignedCount === 1 ? 'user' : 'users'} assigned`
          : 'Define a custom role and its module permissions'
      }
      width="2xl"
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
            icon={mode === 'create' ? <ShieldCheck size={14} /> : <Save size={14} />}
            onClick={submit}
          >
            {mode === 'create' ? 'Create Role' : 'Save Changes'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {locked ? (
          <div className="flex items-start gap-2.5 rounded-[12px] border border-[#E5E7EB] bg-[#FBFBFB] p-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#EEEFF2] text-[#686868]">
              <Lock size={15} />
            </span>
            <div>
              <p className="text-[12px] font-semibold text-[#1E1E1E]">Protected system role</p>
              <p className="mt-0.5 text-[11px] leading-[1.5] text-[#686868]">
                The role name and permissions are managed by StockWise. You can update the
                description, but permission changes must be made through a custom role.
              </p>
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-[1.5fr_1fr] gap-4">
          <FormField label="Role Name" htmlFor="roleName" error={errors.name}>
            <Input
              id="roleName"
              value={name}
              disabled={locked}
              onChange={(event) => {
                setName(event.target.value)
                setDirty(true)
                setErrors((current) => {
                  const next = { ...current }
                  delete next.name
                  return next
                })
              }}
              placeholder="e.g. Regional Coordinator"
              invalid={Boolean(errors.name)}
              autoFocus={!locked}
            />
          </FormField>
          <FormField label="Role Type">
            <div className="flex h-[46px] items-center justify-between rounded-[14px] border border-[#ECEFF3] bg-[#F5F5F7] px-[14px]">
              <span className="text-[13px] font-medium text-[#4B4B4B]">
                {mode === 'edit' ? role?.type : 'Custom Role'}
              </span>
              {mode === 'edit' && role?.type === 'System Role' ? (
                <Lock size={14} className="text-[#989898]" />
              ) : (
                <Badge tone="neutral" variant="tag">
                  Editable
                </Badge>
              )}
            </div>
          </FormField>
        </div>

        <FormField
          label="Description"
          htmlFor="roleDescription"
          error={errors.description}
          helper="Explain what this role is responsible for. This helps administrators assign the right access."
        >
          <Textarea
            id="roleDescription"
            value={description}
            onChange={(event) => {
              setDescription(event.target.value)
              setDirty(true)
              setErrors((current) => {
                const next = { ...current }
                delete next.description
                return next
              })
            }}
            placeholder="Describe the role's responsibilities and scope."
            invalid={Boolean(errors.description)}
            className="min-h-[74px]"
          />
        </FormField>

        <div className="rounded-[12px] border border-[#E5E7EB]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEFF3] bg-[#FBFBFB] px-3.5 py-2.5">
            <div>
              <p className="text-[12px] font-semibold text-[#1E1E1E]">Permission configuration</p>
              <p className="mt-0.5 text-[10.5px] text-[#989898]">
                {totalSelected} of {totalPermissions} permissions selected
              </p>
            </div>
            {!locked ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleAll}
                  className="inline-flex h-7 items-center gap-1 rounded-[7px] border border-[#E5E7EB] bg-white px-2 text-[10.5px] font-medium text-[#475569] hover:bg-[#F7F7F7]"
                >
                  {totalSelected === totalPermissions ? 'Clear all' : 'Select all'}
                </button>
              </div>
            ) : (
              <Badge tone="neutral" variant="tag" icon={<Lock size={10} />}>
                Read only
              </Badge>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-separate border-spacing-0">
              <thead>
                <tr>
                  <th className="sticky left-0 z-[1] w-[220px] border-b border-r border-[#EFEFF3] bg-[#FCFCFC] px-3 py-2 text-left text-[11px] font-semibold text-[#4B4B4B]">
                    Module
                  </th>
                  {PERMISSION_ACTIONS.map((action) => (
                    <th
                      key={action}
                      className="w-[88px] border-b border-r border-[#EFEFF3] bg-[#FCFCFC] px-2 py-2 text-center text-[10.5px] font-semibold text-[#4B4B4B] last:border-r-0"
                    >
                      {actionLabels[action]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PERMISSION_MODULES.map((module) => {
                  const selected = permissions[module]
                  const all = selected.length === PERMISSION_ACTIONS.length
                  const some = selected.length > 0 && !all
                  return (
                    <tr key={module} className="group">
                      <td className="sticky left-0 z-[1] border-b border-r border-[#EFEFF3] bg-white px-3 py-2 group-hover:bg-[#FBFCFB]">
                        <div className="flex items-center gap-2">
                          <MatrixCheckbox
                            checked={all}
                            indeterminate={some}
                            disabled={locked}
                            label={`Toggle all ${module} permissions`}
                            onChange={() => toggleModule(module)}
                          />
                          <button
                            type="button"
                            disabled={locked}
                            onClick={() => toggleModule(module)}
                            className="text-left text-[11.5px] font-medium text-[#1E1E1E] disabled:cursor-not-allowed"
                          >
                            {module}
                          </button>
                        </div>
                      </td>
                      {PERMISSION_ACTIONS.map((action) => (
                        <td
                          key={action}
                          className="border-b border-r border-[#EFEFF3] px-2 py-2 text-center last:border-r-0 group-hover:bg-[#FBFCFB]"
                        >
                          <MatrixCheckbox
                            checked={selected.includes(action)}
                            disabled={locked}
                            label={`${actionLabels[action]} ${module}`}
                            onChange={() => toggleAction(module, action)}
                          />
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {errors.permissions ? (
          <p className="text-[11px] font-medium text-[#DC2626]">{errors.permissions}</p>
        ) : null}
      </div>
    </Modal>
  )
}

function MatrixCheckbox({
  checked,
  indeterminate = false,
  disabled,
  label,
  onChange,
}: {
  checked: boolean
  indeterminate?: boolean
  disabled?: boolean
  label: string
  onChange: () => void
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange()}
      className={cn(
        'flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-[4px] border transition-colors',
        checked || indeterminate
          ? 'border-[#166534] bg-[#166534] text-white'
          : 'border-[#D0D2D6] bg-white',
        disabled && 'cursor-not-allowed opacity-60',
      )}
    >
      {indeterminate ? (
        <Minus size={10} strokeWidth={3} />
      ) : checked ? (
        <Check size={10} strokeWidth={3} />
      ) : null}
    </button>
  )
}
