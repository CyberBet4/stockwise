import { CalendarDays, Clock3, Mail, MapPin, Phone, ShieldCheck, UserCog } from '../../../components/ui/icons'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { Avatar } from '../../../components/ui/Avatar'
import { Badge, RoleTypeBadge, StatusBadge } from '../../../components/ui/Badge'
import { formatDateTime, fullName } from '../../../lib/utils'
import type { Activity, Facility, Role, User } from '../../../types'

interface UserDetailsModalProps {
  open: boolean
  user: User
  role?: Role
  facilities: Facility[]
  activities: Activity[]
  onClose: () => void
  onEdit: () => void
  onManageAccess: () => void
}

export function UserDetailsModal({
  open,
  user,
  role,
  facilities,
  activities,
  onClose,
  onEdit,
  onManageAccess,
}: UserDetailsModalProps) {
  const name = fullName(user.firstName, user.lastName)
  const recent = activities
    .filter((activity) => activity.user === name)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 3)
  const facilityById = new Map(facilities.map((facility) => [facility.name, facility]))

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="User Details"
      subtitle={user.email}
      width="lg"
      footer={
        <>
          <Button variant="secondary" size="compact" className="flex-1" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="secondary"
            size="compact"
            className="flex-1"
            icon={<UserCog size={14} />}
            onClick={onEdit}
          >
            Edit User
          </Button>
          <Button
            variant="primary"
            size="compact"
            className="flex-1"
            icon={<ShieldCheck size={14} />}
            onClick={onManageAccess}
          >
            Manage Access
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3 rounded-[12px] border border-[#E5E7EB] bg-[#FBFBFB] p-3.5">
          <Avatar firstName={user.firstName} lastName={user.lastName} size="xl" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-[17px] font-semibold text-[#1E1E1E]">{name}</h3>
              <StatusBadge status={user.status} />
            </div>
            <p className="mt-0.5 truncate text-[12px] text-[#686868]">
              {role?.name ?? 'No role assigned'}
              {user.primaryFacility ? ` · ${user.primaryFacility}` : ''}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <Badge tone="muted" variant="tag">
                {user.id.replace('usr-', 'USR-').toUpperCase()}
              </Badge>
              {role ? <RoleTypeBadge type={role.type} /> : null}
            </div>
          </div>
        </div>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Account information
          </h4>
          <div className="grid grid-cols-2 gap-x-5 gap-y-3 rounded-[12px] border border-[#EEEFF2] p-3.5">
            <Detail icon={<Mail size={13} />} label="Email address" value={user.email} />
            <Detail icon={<Phone size={13} />} label="Phone number" value={user.phone} />
            <Detail
              icon={<ShieldCheck size={13} />}
              label="Assigned role"
              value={role?.name ?? '—'}
            />
            <Detail
              icon={<MapPin size={13} />}
              label="Primary facility"
              value={user.primaryFacility ?? 'Not assigned'}
            />
            <Detail
              icon={<CalendarDays size={13} />}
              label="Date added"
              value={user.dateAdded}
            />
            <Detail
              icon={<Clock3 size={13} />}
              label="Last login"
              value={user.lastLogin}
            />
          </div>
        </section>

        <section>
          <div className="mb-2 flex items-center justify-between">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
              Additional facility access
            </h4>
            <span className="text-[10.5px] text-[#989898]">
              {user.additionalFacilities.length} assigned
            </span>
          </div>
          {user.additionalFacilities.length ? (
            <div className="flex flex-wrap gap-1.5">
              {user.additionalFacilities.map((name) => {
                const facility = facilityById.get(name)
                return (
                  <span
                    key={name}
                    className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#E5E7EB] bg-white px-2 py-1 text-[11px] font-medium text-[#4B4B4B]"
                  >
                    <MapPin size={11} className="text-[#989898]" />
                    {name}
                    {facility ? (
                      <span className="text-[10px] text-[#B9B9B9]">{facility.type}</span>
                    ) : null}
                  </span>
                )
              })}
            </div>
          ) : (
            <div className="rounded-[10px] border border-dashed border-[#E5E7EB] px-3 py-2.5 text-[11.5px] text-[#989898]">
              No additional facilities assigned. This user only has access to their primary
              facility.
            </div>
          )}
        </section>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Recent activity by this user
          </h4>
          {recent.length ? (
            <div className="divide-y divide-[#EFEFF3] overflow-hidden rounded-[12px] border border-[#EEEFF2]">
              {recent.map((activity) => (
                <div key={activity.id} className="flex items-start gap-2.5 p-3">
                  <span
                    className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${
                      activity.status === 'Failed'
                        ? 'bg-[#DC2626]'
                        : activity.status === 'Warning'
                          ? 'bg-[#D97706]'
                          : 'bg-[#16A34A]'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-medium text-[#1E1E1E]">{activity.activity}</p>
                    <p className="mt-0.5 truncate text-[11px] text-[#686868]">
                      {activity.description}
                    </p>
                  </div>
                  <span className="shrink-0 text-[10.5px] text-[#989898]">
                    {formatDateTime(activity.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-[10px] border border-dashed border-[#E5E7EB] px-3 py-3 text-[11.5px] text-[#989898]">
              No recorded activity for this user yet.
            </div>
          )}
        </section>
      </div>
    </Modal>
  )
}

function Detail({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.03em] text-[#989898]">
        {icon}
        {label}
      </p>
      <p className="mt-1 truncate text-[12px] font-medium text-[#1E1E1E]" title={value}>
        {value}
      </p>
    </div>
  )
}
