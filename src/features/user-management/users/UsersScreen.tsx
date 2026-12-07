import React, { useEffect, useMemo, useState } from 'react'
import {
  Building2,
  CheckCircle2,
  Eye,
  Pencil,
  Plus,
  Send,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
} from '../../../components/ui/icons'
import { UserManagementHeader } from '../UserManagementHeader'
import { SummaryCard } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Avatar } from '../../../components/ui/Avatar'
import { StatusBadge } from '../../../components/ui/Badge'
import { SearchInput } from '../../../components/ui/Field'
import { ActionMenu } from '../../../components/ui/ActionMenu'
import { FilterSelector } from '../../../components/filters/FilterSelector'
import { FilterToolbar } from '../../../components/filters/FilterToolbar'
import { AppliedFilterChip } from '../../../components/filters/AppliedFilterChip'
import type { FilterCategoryConfig, FilterOption } from '../../../components/filters/types'
import { Table, TableEmpty, TableShell, Td, Th, Tr, RowActionButton } from '../../../components/tables/Table'
import { Pagination } from '../../../components/tables/Pagination'
import { useToast } from '../../../components/feedback/ToastProvider'
import { ConfirmModal } from '../../../components/ui/ConfirmModal'
import { fullName, todayLabel } from '../../../lib/utils'
import type { Activity, Facility, Role, User, UserManagementTab } from '../../../types'
import { UserFormModal, type UserFormValues } from './UserFormModal'
import { UserDetailsModal } from './UserDetailsModal'
import { ManageAccessModal } from './ManageAccessModal'

type ModalState =
  | { kind: 'add' }
  | { kind: 'details'; userId: string }
  | { kind: 'edit'; userId: string }
  | { kind: 'access'; userId: string }
  | { kind: 'deactivate'; userId: string }
  | { kind: 'activate'; userId: string }
  | { kind: 'resend'; userId: string }
  | null

interface UsersScreenProps {
  users: User[]
  roles: Role[]
  facilities: Facility[]
  activities: Activity[]
  tab: UserManagementTab
  onTabChange: (tab: UserManagementTab) => void
  setUsers: React.Dispatch<React.SetStateAction<User[]>>
  onActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => void
  externalQuery?: string
  externalQueryNonce?: number
}

export function UsersScreen({
  users,
  roles,
  facilities,
  activities,
  tab,
  onTabChange,
  setUsers,
  onActivity,
  externalQuery,
  externalQueryNonce,
}: UsersScreenProps) {
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [statusFilters, setStatusFilters] = useState<string[]>([])
  const [roleFilters, setRoleFilters] = useState<string[]>([])
  const [facilityFilters, setFacilityFilters] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [modal, setModal] = useState<ModalState>(null)

  useEffect(() => {
    if (!externalQuery) return
    setQuery(externalQuery)
    setStatusFilters([])
    setRoleFilters([])
    setFacilityFilters([])
    setPage(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalQueryNonce])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return users.filter((user) => {
      const matchesQuery =
        !q ||
        `${user.firstName} ${user.lastName}`.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q) ||
        user.phone.toLowerCase().includes(q)
      const matchesStatus =
        statusFilters.length === 0 || statusFilters.includes(user.status)
      const matchesRole = roleFilters.length === 0 || roleFilters.includes(user.roleId)
      const matchesFacility =
        facilityFilters.length === 0 ||
        (user.primaryFacility ? facilityFilters.includes(user.primaryFacility) : false) ||
        user.additionalFacilities.some((name) => facilityFilters.includes(name))
      return matchesQuery && matchesStatus && matchesRole && matchesFacility
    })
  }, [users, query, statusFilters, roleFilters, facilityFilters])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))

  useEffect(() => {
    if (page > pageCount) setPage(pageCount)
  }, [page, pageCount])

  useEffect(() => {
    setPage(1)
  }, [query, statusFilters, roleFilters, facilityFilters, pageSize])

  const pageUsers = filtered.slice((page - 1) * pageSize, page * pageSize)

  const selectedUser = useMemo(() => {
    if (!modal || !('userId' in modal)) return undefined
    return users.find((user) => user.id === modal.userId)
  }, [modal, users])

  const selectedRole = selectedUser
    ? roles.find((item) => item.id === selectedUser.roleId)
    : undefined

  const activeCount = users.filter((user) => user.status === 'Active').length
  const pendingCount = users.filter((user) => user.status === 'Pending Invitation').length
  const inactiveCount = users.filter((user) => user.status === 'Inactive').length
  const suspendedCount = users.filter((user) => user.status === 'Suspended').length
  const clearFilters = () => {
    setQuery('')
    setStatusFilters([])
    setRoleFilters([])
    setFacilityFilters([])
    setPage(1)
  }

  const toggleFilter = (category: string, value: string) => {
    const toggle = (current: string[]) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    if (category === 'status') setStatusFilters(toggle)
    if (category === 'role') setRoleFilters(toggle)
    if (category === 'facility') setFacilityFilters(toggle)
  }

  const appliedFilters = [
    ...statusFilters.map((value) => ({
      category: 'status' as const,
      categoryLabel: 'Status',
      value,
      valueLabel: value,
    })),
    ...roleFilters.map((value) => ({
      category: 'role' as const,
      categoryLabel: 'Role',
      value,
      valueLabel: roles.find((role) => role.id === value)?.name ?? value,
    })),
    ...facilityFilters.map((value) => ({
      category: 'facility' as const,
      categoryLabel: 'Facility',
      value,
      valueLabel: value,
    })),
  ]

  const statusOptions: FilterOption[] = [
    { value: 'Active', label: 'Active', tone: 'success' },
    { value: 'Inactive', label: 'Inactive', tone: 'neutral' },
    { value: 'Pending Invitation', label: 'Pending Invitation', tone: 'warning' },
    { value: 'Suspended', label: 'Suspended', tone: 'danger' },
  ]

  const filterCategories: FilterCategoryConfig[] = [
    {
      value: 'status',
      label: 'Status',
      icon: <CheckCircle2 size={15} />,
      options: statusOptions,
      display: 'status',
      panelWidth: 245,
    },
    {
      value: 'role',
      label: 'Role',
      icon: <Users size={15} />,
      options: roles.map((role) => ({ value: role.id, label: role.name })),
      display: 'text',
      panelWidth: 270,
    },
    {
      value: 'facility',
      label: 'Facility',
      icon: <Building2 size={15} />,
      options: facilities.map((facility) => ({
        value: facility.name,
        label: facility.name,
        description: facility.type,
      })),
      display: 'facility',
      searchable: true,
      searchPlaceholder: 'Search',
      emptyMessage: 'No facilities found.',
      panelWidth: 300,
    },
  ]

  const addUser = (values: UserFormValues) => {
    const newUser: User = {
      id: `usr-${Date.now()}`,
      ...values,
      status: 'Pending Invitation',
      dateAdded: todayLabel(),
      lastLogin: 'Never',
    }
    setUsers((current) => [newUser, ...current])
    onActivity({
      user: 'Adaeze Okonkwo',
      activity: 'User invited',
      module: 'User Management',
      description: `Invitation sent to ${values.email}.`,
      ip: '102.89.34.12',
      status: 'Success',
    })
    toast({
      title: 'Invitation sent',
      message: `${fullName(values.firstName, values.lastName)} will receive an email invitation to create their password.`,
    })
    setModal(null)
    clearFilters()
  }

  const editUser = (values: UserFormValues) => {
    if (!selectedUser) return
    setUsers((current) =>
      current.map((user) =>
        user.id === selectedUser.id
          ? {
              ...user,
              ...values,
              primaryFacility: values.primaryFacility,
              additionalFacilities: values.additionalFacilities,
            }
          : user,
      ),
    )
    onActivity({
      user: 'Adaeze Okonkwo',
      activity: 'User updated',
      module: 'User Management',
      description: `Updated account details for ${fullName(values.firstName, values.lastName)}.`,
      ip: '102.89.34.12',
      status: 'Success',
    })
    toast({ title: 'User updated', message: 'The account details were saved successfully.' })
    setModal(null)
  }

  const saveAccess = (primary: string, additional: string[]) => {
    if (!selectedUser) return
    const before = new Set(
      selectedUser.primaryFacility
        ? [selectedUser.primaryFacility, ...selectedUser.additionalFacilities]
        : selectedUser.additionalFacilities,
    )
    const after = new Set([primary, ...additional])
    const added = [...after].filter((item) => !before.has(item))
    const removed = [...before].filter((item) => !after.has(item))
    setUsers((current) =>
      current.map((user) =>
        user.id === selectedUser.id
          ? { ...user, primaryFacility: primary, additionalFacilities: additional }
          : user,
      ),
    )
    if (added.length || removed.length) {
      onActivity({
        user: 'Adaeze Okonkwo',
        activity: added.length ? 'Facility access added' : 'Facility access removed',
        module: 'Facility Access',
        description: added.length
          ? `Added ${added.join(', ')} to ${fullName(selectedUser.firstName, selectedUser.lastName)}’s access.`
          : `Removed ${removed.join(', ')} from ${fullName(selectedUser.firstName, selectedUser.lastName)}’s access.`,
        ip: '102.89.34.12',
        status: 'Success',
      })
    }
    toast({
      title: 'Access updated',
      message: `${fullName(selectedUser.firstName, selectedUser.lastName)} now has access to ${after.size} facilities.`,
    })
    setModal(null)
  }

  const changeStatus = (next: User['status']) => {
    if (!selectedUser) return
    setUsers((current) =>
      current.map((user) =>
        user.id === selectedUser.id ? { ...user, status: next } : user,
      ),
    )
    const name = fullName(selectedUser.firstName, selectedUser.lastName)
    if (next === 'Active') {
      onActivity({
        user: 'Adaeze Okonkwo',
        activity: 'User activated',
        module: 'User Management',
        description: `Restored account access for ${name}.`,
        ip: '102.89.34.12',
        status: 'Success',
      })
      toast({ title: 'User activated', message: `${name} can now access StockWise.` })
    } else {
      onActivity({
        user: 'Adaeze Okonkwo',
        activity: 'User deactivated',
        module: 'User Management',
        description: `Deactivated the account for ${name}.`,
        ip: '102.89.34.12',
        status: 'Success',
      })
      toast({
        title: 'User deactivated',
        message: `${name} can no longer access StockWise until reactivated.`,
      })
    }
    setModal(null)
  }

  const resendInvitation = () => {
    if (!selectedUser) return
    const name = fullName(selectedUser.firstName, selectedUser.lastName)
    setUsers((current) =>
      current.map((user) =>
        user.id === selectedUser.id ? { ...user, status: 'Pending Invitation' } : user,
      ),
    )
    onActivity({
      user: 'Adaeze Okonkwo',
      activity: 'User invited',
      module: 'User Management',
      description: `Resent the invitation to ${selectedUser.email}.`,
      ip: '102.89.34.12',
      status: 'Success',
    })
    toast({
      title: 'Invitation resent',
      message: `A new invitation was sent to ${selectedUser.email}.`,
    })
    setModal(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <UserManagementHeader
        tab={tab}
        onTabChange={onTabChange}
        title="User Management"
        description="Manage users, roles and access across your organisation."
        actions={
          <Button
            variant="primary"
            size="default"
            icon={<Plus size={16} />}
            onClick={() => setModal({ kind: 'add' })}
          >
            Add User
          </Button>
        }
      />

      <div className="grid grid-cols-4 gap-3">
        <SummaryCard
          label="Total Users"
          value={users.length}
          caption={`Across ${facilities.length} facilities`}
        />
        <SummaryCard
          label="Active Users"
          value={activeCount}
          accent="success"
          caption={`${Math.round((activeCount / Math.max(users.length, 1)) * 100)}% of all users`}
        />
        <SummaryCard
          label="Pending Invitations"
          value={pendingCount}
          accent="warning"
          caption="Awaiting acceptance"
        />
        <SummaryCard
          label="Inactive Users"
          value={inactiveCount}
          caption={`${suspendedCount} suspended account${suspendedCount === 1 ? '' : 's'}`}
        />
      </div>

      <FilterToolbar
        search={
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search by name, email or phone"
            ariaLabel="Search users"
            className="w-[290px] shrink-0"
          />
        }
        chips={appliedFilters.map((filter) => (
          <AppliedFilterChip
            key={`${filter.category}-${filter.value}`}
            category={filter.category}
            categoryLabel={filter.categoryLabel}
            valueLabel={filter.valueLabel}
            onRemove={() => toggleFilter(filter.category, filter.value)}
          />
        ))}
        filter={
          <FilterSelector
            categories={filterCategories}
            selections={{
              status: statusFilters,
              role: roleFilters,
              facility: facilityFilters,
            }}
            onToggle={toggleFilter}
            ariaLabel="Filter users"
          />
        }
      />

      <TableShell>
        <Table>
          <thead>
            <tr>
              <Th className="w-[19%]">User</Th>
              <Th className="w-[22%]">Email Address</Th>
              <Th className="w-[14%]">Role</Th>
              <Th className="w-[16%]">Assigned Facility</Th>
              <Th className="w-[11%]">Last Login</Th>
              <Th className="w-[14%]" align="center">
                Status
              </Th>
              <Th className="w-[4%]" align="center">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {pageUsers.length ? (
              pageUsers.map((user) => {
                const userRole = roles.find((item) => item.id === user.roleId)
                const canDeactivate =
                  user.status === 'Active' || user.status === 'Pending Invitation'
                return (
                  <Tr key={user.id}>
                    <Td>
                      <button
                        type="button"
                        onClick={() => setModal({ kind: 'details', userId: user.id })}
                        className="flex min-w-0 items-center gap-2.5 text-left"
                      >
                        <Avatar firstName={user.firstName} lastName={user.lastName} size="md" />
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-semibold text-[#1E1E1E]">
                            {fullName(user.firstName, user.lastName)}
                          </span>
                          <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                            {user.phone}
                          </span>
                        </span>
                      </button>
                    </Td>
                    <Td className="text-[12px]">
                      <span className="block truncate" title={user.email}>
                        {user.email}
                      </span>
                    </Td>
                    <Td className="text-[12px] text-[#4B4B4B]">
                      <span className="line-clamp-2" title={userRole?.name}>
                        {userRole?.name ?? '—'}
                      </span>
                    </Td>
                    <Td>
                      <span className="block truncate text-[12px] text-[#4B4B4B]">
                        {user.primaryFacility ?? 'Unassigned'}
                      </span>
                      <span className="mt-0.5 block text-[10.5px] text-[#989898]">
                        {user.additionalFacilities.length
                          ? `+${user.additionalFacilities.length} additional`
                          : 'No additional access'}
                      </span>
                    </Td>
                    <Td className="text-[12px]">
                      {(() => {
                        const [loginDate, loginTime] = user.lastLogin.split(', ')
                        return (
                          <span className="block">
                            <span className="block truncate">{loginDate}</span>
                            {loginTime ? (
                              <span className="mt-0.5 block text-[10.5px] text-[#989898]">
                                {loginTime}
                              </span>
                            ) : null}
                          </span>
                        )
                      })()}
                    </Td>
                    <Td align="center">
                      <StatusBadge status={user.status} />
                    </Td>
                    <Td align="center">
                      <ActionMenu
                        ariaLabel={`Actions for ${fullName(user.firstName, user.lastName)}`}
                        trigger={<RowActionButton onClick={() => {}} />}
                        items={[
                          {
                            label: 'View Details',
                            icon: <Eye size={15} />,
                            onSelect: () => setModal({ kind: 'details', userId: user.id }),
                          },
                          {
                            label: 'Edit User',
                            icon: <Pencil size={15} />,
                            onSelect: () => setModal({ kind: 'edit', userId: user.id }),
                          },
                          {
                            label: 'Manage Access',
                            icon: <ShieldCheck size={15} />,
                            onSelect: () => setModal({ kind: 'access', userId: user.id }),
                          },
                          ...(user.status === 'Pending Invitation'
                            ? [
                                {
                                  label: 'Resend Invitation',
                                  icon: <Send size={15} />,
                                  onSelect: () => setModal({ kind: 'resend', userId: user.id }),
                                },
                              ]
                            : []),
                          canDeactivate
                            ? {
                                label: 'Deactivate User',
                                icon: <UserX size={15} />,
                                tone: 'danger' as const,
                                onSelect: () =>
                                  setModal({ kind: 'deactivate', userId: user.id }),
                              }
                            : {
                                label: 'Activate User',
                                icon: <UserCheck size={15} />,
                                onSelect: () =>
                                  setModal({ kind: 'activate', userId: user.id }),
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
                title="No users match your filters"
                description="Try a different name, email, role or facility."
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

      <UserFormModal
        open={modal?.kind === 'add' || modal?.kind === 'edit'}
        mode={modal?.kind === 'edit' ? 'edit' : 'add'}
        user={modal?.kind === 'edit' ? selectedUser : undefined}
        users={users}
        roles={roles}
        facilities={facilities}
        onClose={() => setModal(null)}
        onSave={modal?.kind === 'edit' ? editUser : addUser}
      />

      {selectedUser ? (
        <>
          <UserDetailsModal
            open={modal?.kind === 'details'}
            user={selectedUser}
            role={selectedRole}
            facilities={facilities}
            activities={activities}
            onClose={() => setModal(null)}
            onEdit={() => setModal({ kind: 'edit', userId: selectedUser.id })}
            onManageAccess={() => setModal({ kind: 'access', userId: selectedUser.id })}
          />
          <ManageAccessModal
            open={modal?.kind === 'access'}
            user={selectedUser}
            role={selectedRole}
            facilities={facilities}
            onClose={() => setModal(null)}
            onSave={saveAccess}
          />
        </>
      ) : null}

      <ConfirmModal
        open={modal?.kind === 'deactivate'}
        onClose={() => setModal(null)}
        onConfirm={() => changeStatus('Inactive')}
        title="Deactivate User?"
        message="Are you sure you want to deactivate this user? They will no longer be able to access StockWise until their account is reactivated."
        confirmLabel="Deactivate User"
        tone="danger"
        icon="user-x"
      />

      <ConfirmModal
        open={modal?.kind === 'activate'}
        onClose={() => setModal(null)}
        onConfirm={() => changeStatus('Active')}
        title="Activate User?"
        message="This will restore the user's access to StockWise based on their assigned role and facility permissions."
        confirmLabel="Activate User"
        tone="success"
        icon="user-check"
      />

      <ConfirmModal
        open={modal?.kind === 'resend'}
        onClose={() => setModal(null)}
        onConfirm={resendInvitation}
        title="Resend Invitation?"
        message="Send a new account invitation to this user's registered email address?"
        confirmLabel="Resend Invitation"
        tone="info"
        icon="send"
      />
    </div>
  )
}
