import React, { useEffect, useMemo, useState } from 'react'
import { Building2, Pencil, Plus, Trash2 } from '../../../components/ui/icons'
import { UserManagementHeader } from '../UserManagementHeader'
import { SummaryCard } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Avatar } from '../../../components/ui/Avatar'
import { Badge } from '../../../components/ui/Badge'
import { FilterSelect, SearchInput } from '../../../components/ui/Field'
import { ActionMenu } from '../../../components/ui/ActionMenu'
import { Table, TableEmpty, TableShell, Td, Th, Tr, RowActionButton } from '../../../components/tables/Table'
import { Pagination } from '../../../components/tables/Pagination'
import { useToast } from '../../../components/feedback/ToastProvider'
import { fullName } from '../../../lib/utils'
import type { Activity, Facility, Role, User, UserManagementTab } from '../../../types'
import { FacilityAssignmentModal } from './FacilityAssignmentModal'
import { RemoveAccessModal } from './RemoveAccessModal'

type ModalState =
  | { kind: 'assign' }
  | { kind: 'edit'; userId: string }
  | { kind: 'remove'; userId: string }
  | null

interface FacilityAccessScreenProps {
  users: User[]
  roles: Role[]
  facilities: Facility[]
  tab: UserManagementTab
  onTabChange: (tab: UserManagementTab) => void
  setUsers: React.Dispatch<React.SetStateAction<User[]>>
  onActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => void
}

function accessStatus(user: User) {
  if (!user.primaryFacility) return { label: 'No Access', tone: 'warning' as const }
  if (user.additionalFacilities.length > 0) return { label: 'Full Access', tone: 'success' as const }
  return { label: 'Primary Only', tone: 'brand' as const }
}

export function FacilityAccessScreen({
  users,
  roles,
  facilities,
  tab,
  onTabChange,
  setUsers,
  onActivity,
}: FacilityAccessScreenProps) {
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [facilityFilter, setFacilityFilter] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [modal, setModal] = useState<ModalState>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return users.filter((user) => {
      const matchesQuery =
        !q ||
        `${user.firstName} ${user.lastName}`.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q)
      const matchesFacility =
        !facilityFilter ||
        user.primaryFacility === facilityFilter ||
        user.additionalFacilities.includes(facilityFilter)
      return matchesQuery && matchesFacility
    })
  }, [users, query, facilityFilter])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  useEffect(() => {
    if (page > pageCount) setPage(pageCount)
  }, [page, pageCount])
  useEffect(() => {
    setPage(1)
  }, [query, facilityFilter, pageSize])

  const pageUsers = filtered.slice((page - 1) * pageSize, page * pageSize)
  const selectedUser = useMemo(() => {
    if (!modal || !('userId' in modal)) return undefined
    return users.find((user) => user.id === modal.userId)
  }, [modal, users])

  const assignedUsers = users.filter((user) => user.primaryFacility).length
  const unassignedUsers = users.filter((user) => !user.primaryFacility).length

  const saveAssignment = (userId: string, primary: string, additional: string[]) => {
    const target = users.find((user) => user.id === userId)
    if (!target) return
    const before = new Set(
      target.primaryFacility
        ? [target.primaryFacility, ...target.additionalFacilities]
        : target.additionalFacilities,
    )
    const after = new Set([primary, ...additional])
    const added = [...after].filter((item) => !before.has(item))
    const removed = [...before].filter((item) => !after.has(item))

    setUsers((current) =>
      current.map((user) =>
        user.id === userId
          ? { ...user, primaryFacility: primary, additionalFacilities: additional }
          : user,
      ),
    )
    onActivity({
      user: 'Adaeze Okonkwo',
      activity: added.length || !removed.length ? 'Facility access added' : 'Facility access removed',
      module: 'Facility Access',
      description: added.length
        ? `Added ${added.join(', ')} to ${fullName(target.firstName, target.lastName)}’s access.`
        : `Updated facility access for ${fullName(target.firstName, target.lastName)}.`,
      ip: '102.89.34.12',
      status: 'Success',
    })
    toast({
      title: 'Facility assignment saved',
      message: `${fullName(target.firstName, target.lastName)} now has access to ${after.size} ${after.size === 1 ? 'facility' : 'facilities'}.`,
    })
    setModal(null)
  }

  const removeAccess = (facility: string, newPrimary?: string) => {
    if (!selectedUser) return
    setUsers((current) =>
      current.map((user) => {
        if (user.id !== selectedUser.id) return user
        const nextAdditional = user.additionalFacilities.filter((name) => name !== facility)
        if (user.primaryFacility === facility) {
          return {
            ...user,
            primaryFacility: newPrimary ?? null,
            additionalFacilities: nextAdditional.filter((name) => name !== newPrimary),
          }
        }
        return { ...user, additionalFacilities: nextAdditional }
      }),
    )
    onActivity({
      user: 'Adaeze Okonkwo',
      activity: 'Facility access removed',
      module: 'Facility Access',
      description: `Removed ${facility} from ${fullName(selectedUser.firstName, selectedUser.lastName)}’s access.`,
      ip: '102.89.34.12',
      status: 'Success',
    })
    toast({
      title: 'Facility access removed',
      message: `${fullName(selectedUser.firstName, selectedUser.lastName)} no longer has access to ${facility}.`,
    })
    setModal(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <UserManagementHeader
        tab={tab}
        onTabChange={onTabChange}
        title="Facility Access"
        description="See how users are assigned to facilities and warehouses across the organisation."
        actions={
          <Button
            variant="primary"
            size="default"
            icon={<Plus size={16} />}
            onClick={() => setModal({ kind: 'assign' })}
          >
            Add Assignment
          </Button>
        }
      />

      <div className="grid grid-cols-3 gap-3">
        <SummaryCard
          label="Total Facilities"
          value={facilities.length}
          caption="Hospitals, stores and offices"
        />
        <SummaryCard
          label="Total Assigned Users"
          value={assignedUsers}
          accent="success"
          caption="Users with a primary facility"
        />
        <SummaryCard
          label="Users Without Facility Assignment"
          value={unassignedUsers}
          accent="warning"
          caption="Require facility access"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search by user name or email"
          ariaLabel="Search facility assignments"
          className="w-[300px] shrink-0"
        />
        <FilterSelect
          value={facilityFilter}
          onChange={setFacilityFilter}
          ariaLabel="Filter by facility"
          placeholder="All Facilities"
          className="ml-auto w-[200px] shrink-0"
          options={facilities.map((facility) => ({
            value: facility.name,
            label: facility.name,
          }))}
        />
      </div>

      <TableShell>
        <Table>
          <thead>
            <tr>
              <Th className="w-[20%]">User</Th>
              <Th className="w-[19%]">Email</Th>
              <Th className="w-[14%]">Role</Th>
              <Th className="w-[15%]">Primary Facility</Th>
              <Th className="w-[15%]">Additional Facilities</Th>
              <Th className="w-[13%]" align="center">
                Access Status
              </Th>
              <Th className="w-[4%]" align="center">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {pageUsers.length ? (
              pageUsers.map((user) => {
                const role = roles.find((item) => item.id === user.roleId)
                const status = accessStatus(user)
                const additional = user.additionalFacilities
                return (
                  <Tr key={user.id}>
                    <Td>
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar firstName={user.firstName} lastName={user.lastName} size="md" />
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-[#1E1E1E]">
                            {fullName(user.firstName, user.lastName)}
                          </p>
                          <p className="mt-0.5 truncate text-[10.5px] text-[#989898]">
                            {user.phone}
                          </p>
                        </div>
                      </div>
                    </Td>
                    <Td className="text-[12px]">
                      <span className="block truncate" title={user.email}>
                        {user.email}
                      </span>
                    </Td>
                    <Td className="text-[12px] text-[#4B4B4B]">
                      <span className="line-clamp-2" title={role?.name}>
                        {role?.name ?? '—'}
                      </span>
                    </Td>
                    <Td>
                      {user.primaryFacility ? (
                        <span className="inline-flex items-center gap-1.5 text-[12px] text-[#4B4B4B]">
                          <Building2 size={12} className="text-[#989898]" />
                          <span className="truncate">{user.primaryFacility}</span>
                        </span>
                      ) : (
                        <span className="text-[11.5px] text-[#989898]">Unassigned</span>
                      )}
                    </Td>
                    <Td>
                      {additional.length ? (
                        <span
                          className="inline-flex max-w-full items-center gap-1 rounded-[6px] bg-[#F3F4F6] px-1.5 py-1 text-[10.5px] font-medium text-[#4B4B4B]"
                          title={additional.join(', ')}
                        >
                          <span className="truncate">{additional[0]}</span>
                          {additional.length > 1 ? (
                            <span className="shrink-0 text-[#989898]">
                              +{additional.length - 1}
                            </span>
                          ) : null}
                        </span>
                      ) : (
                        <span className="text-[11.5px] text-[#B9B9B9]">—</span>
                      )}
                    </Td>
                    <Td align="center">
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </Td>
                    <Td align="center">
                      <ActionMenu
                        ariaLabel={`Facility actions for ${fullName(user.firstName, user.lastName)}`}
                        trigger={<RowActionButton onClick={() => {}} />}
                        items={[
                          {
                            label: 'Edit Assignment',
                            icon: <Pencil size={15} />,
                            onSelect: () => setModal({ kind: 'edit', userId: user.id }),
                          },
                          {
                            label: 'Remove Access',
                            icon: <Trash2 size={15} />,
                            tone: 'danger',
                            disabled: !user.primaryFacility,
                            hint: 'This user has no facility access to remove.',
                            onSelect: () => setModal({ kind: 'remove', userId: user.id }),
                          },
                        ]}
                      />
                    </Td>
                  </Tr>
                )
              })
            ) : (
              <TableEmpty
                colSpan={7}
                title="No facility assignments match your filters"
                description="Try a different user or facility."
              />
            )}
          </tbody>
        </Table>
        <Pagination
          page={page}
          pageSize={pageSize}
          total={filtered.length}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          itemLabel="users"
        />
      </TableShell>

      <FacilityAssignmentModal
        open={modal?.kind === 'assign' || modal?.kind === 'edit'}
        mode={modal?.kind === 'edit' ? 'edit' : 'assign'}
        user={modal?.kind === 'edit' ? selectedUser : undefined}
        users={users}
        roles={roles}
        facilities={facilities}
        onClose={() => setModal(null)}
        onSave={saveAssignment}
      />

      {selectedUser ? (
        <RemoveAccessModal
          open={modal?.kind === 'remove'}
          user={selectedUser}
          facilities={facilities}
          onClose={() => setModal(null)}
          onRemove={removeAccess}
        />
      ) : null}
    </div>
  )
}
