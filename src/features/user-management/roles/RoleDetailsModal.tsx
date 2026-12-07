import { Clock3, Lock, ShieldCheck, Users } from '../../../components/ui/icons'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { Badge, RoleTypeBadge } from '../../../components/ui/Badge'
import { PERMISSION_ACTIONS, PERMISSION_MODULES, type Role } from '../../../types'

interface RoleDetailsModalProps {
  open: boolean
  role: Role
  assignedCount: number
  onClose: () => void
  onEdit: () => void
}

const actionLabels: Record<string, string> = {
  view: 'View',
  create: 'Create',
  edit: 'Edit',
  approve: 'Approve',
  delete: 'Delete',
  manage: 'Manage',
}

export function RoleDetailsModal({
  open,
  role,
  assignedCount,
  onClose,
  onEdit,
}: RoleDetailsModalProps) {
  const modulesWithPermissions = PERMISSION_MODULES.filter(
    (module) => role.permissions[module].length > 0,
  )
  const permissionCount = Object.values(role.permissions).reduce(
    (sum, actions) => sum + actions.length,
    0,
  )

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Role Details"
      subtitle={role.type}
      width="xl"
      footer={
        <>
          <Button variant="secondary" size="compact" className="flex-1" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            size="compact"
            className="flex-1"
            icon={<ShieldCheck size={14} />}
            onClick={onEdit}
          >
            Edit Role
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3.5 rounded-[12px] border border-[#E5E7EB] bg-[#FBFBFB] p-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#E8F0EB] text-[#166534]">
            <ShieldCheck size={21} strokeWidth={1.8} />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[17px] font-semibold text-[#1E1E1E]">{role.name}</h3>
            <p className="mt-1 text-[12px] leading-[1.5] text-[#686868]">{role.description}</p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <RoleTypeBadge type={role.type} />
              <Badge tone="muted" variant="tag">
                {permissionCount} permissions
              </Badge>
              {role.type === 'System Role' ? (
                <Badge tone="neutral" variant="tag" icon={<Lock size={10} />}>
                  Protected
                </Badge>
              ) : null}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <InfoTile
            icon={<Users size={14} />}
            label="Assigned users"
            value={`${assignedCount}`}
          />
          <InfoTile
            icon={<ShieldCheck size={14} />}
            label="Role type"
            value={role.type}
          />
          <InfoTile
            icon={<Clock3 size={14} />}
            label="Last updated"
            value={role.updatedAt}
          />
        </div>

        <section>
          <div className="mb-2 flex items-center justify-between">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
              Permissions by module
            </h4>
            <span className="text-[10.5px] text-[#989898]">
              {modulesWithPermissions.length} of {PERMISSION_MODULES.length} modules
            </span>
          </div>
          <div className="overflow-hidden rounded-[12px] border border-[#EEEFF2]">
            {modulesWithPermissions.length ? (
              modulesWithPermissions.map((module) => (
                <div
                  key={module}
                  className="flex items-start justify-between gap-4 border-b border-[#EFEFF3] px-3 py-2.5 last:border-b-0"
                >
                  <p className="w-[150px] shrink-0 text-[11.5px] font-medium text-[#1E1E1E]">
                    {module}
                  </p>
                  <div className="flex flex-wrap justify-end gap-1">
                    {PERMISSION_ACTIONS.filter((action) =>
                      role.permissions[module].includes(action),
                    ).map((action) => (
                      <Badge key={action} tone="neutral" variant="tag">
                        {actionLabels[action]}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <p className="px-3 py-6 text-center text-[11.5px] text-[#989898]">
                No permissions assigned to this role.
              </p>
            )}
          </div>
        </section>

        <p className="text-[10.5px] leading-[1.5] text-[#989898]">
          Role permissions define what a user can do. Facility assignments define where those
          permissions apply.
        </p>
      </div>
    </Modal>
  )
}

function InfoTile({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="rounded-[10px] border border-[#EEEFF2] bg-white px-3 py-2.5">
      <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.04em] text-[#989898]">
        {icon}
        {label}
      </p>
      <p className="mt-1 text-[12.5px] font-semibold text-[#1E1E1E]">{value}</p>
    </div>
  )
}
