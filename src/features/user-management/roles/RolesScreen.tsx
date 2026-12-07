import React, { useEffect, useMemo, useState } from 'react'
import {
  Eye,
  Lock,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  UserRound,
  Users,
} from '../../../components/ui/icons'
import { UserManagementHeader } from '../UserManagementHeader'
import { SummaryCard } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { RoleTypeBadge } from '../../../components/ui/Badge'
import { FilterSelect, SearchInput } from '../../../components/ui/Field'
import { ActionMenu } from '../../../components/ui/ActionMenu'
import { Table, TableEmpty, TableShell, Td, Th, Tr, RowActionButton } from '../../../components/tables/Table'
import { Pagination } from '../../../components/tables/Pagination'
import { useToast } from '../../../components/feedback/ToastProvider'
import { todayLabel } from '../../../lib/utils'
import type { Activity, Role, User, UserManagementTab } from '../../../types'
import { RoleFormModal, type RoleFormValues } from './RoleFormModal'
import { RoleDetailsModal } from './RoleDetailsModal'
import { DeleteRoleModal } from './DeleteRoleModal'

type ModalState =
  | { kind: 'create' }
  | { kind: 'details'; roleId: string }
  | { kind: 'edit'; roleId: string }
  | { kind: 'delete'; roleId: string }
  | null

interface RolesScreenProps {
  roles: Role[]
  users: User[]
  tab: UserManagementTab
  onTabChange: (tab: UserManagementTab) => void
  setRoles: React.Dispatch<React.SetStateAction<Role[]>>
  onActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => void
}

export function RolesScreen({
  roles,
  users,
  tab,
  onTabChange,
  setRoles,
  onActivity,
}: RolesScreenProps) {
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [modal, setModal] = useState<ModalState>(null)

  const assignedCount = (roleId: string) =>
    users.filter((user) => user.roleId === roleId).length

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return roles.filter((role) => {
      const matchesQuery =
        !q ||
        role.name.toLowerCase().includes(q) ||
        role.description.toLowerCase().includes(q)
      const matchesType = !type || role.type === type
      return matchesQuery && matchesType
    })
  }, [roles, query, type])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  useEffect(() => {
    if (page > pageCount) setPage(pageCount)
  }, [page, pageCount])
  useEffect(() => {
    setPage(1)
  }, [query, type, pageSize])

  const pageRoles = filtered.slice((page - 1) * pageSize, page * pageSize)
  const selectedRole = useMemo(() => {
    if (!modal || !('roleId' in modal)) return undefined
    return roles.find((role) => role.id === modal.roleId)
  }, [modal, roles])

  const selectedAssigned = selectedRole ? assignedCount(selectedRole.id) : 0

  const saveRole = (values: RoleFormValues) => {
    if (modal?.kind === 'create') {
      const newRole: Role = {
        id: `role-${Date.now()}`,
        name: values.name,
        description: values.description,
        type: 'Custom Role',
        permissions: values.permissions,
        updatedAt: todayLabel(),
      }
      setRoles((current) => [newRole, ...current])
      onActivity({
        user: 'Adaeze Okonkwo',
        activity: 'Permissions updated',
        module: 'User Management',
        description: `Created the ${values.name} custom role.`,
        ip: '102.89.34.12',
        status: 'Success',
      })
      toast({ title: 'Role created', message: `${values.name} is now available for assignment.` })
      setModal(null)
      return
    }

    if (modal?.kind === 'edit' && selectedRole) {
      setRoles((current) =>
        current.map((role) =>
          role.id === selectedRole.id
            ? {
                ...role,
                name: values.name,
                description: values.description,
                permissions: values.permissions,
                updatedAt: todayLabel(),
              }
            : role,
        ),
      )
      onActivity({
        user: 'Adaeze Okonkwo',
        activity: 'Permissions updated',
        module: 'User Management',
        description: `Updated the ${values.name} role.`,
        ip: '102.89.34.12',
        status: 'Success',
      })
      toast({ title: 'Role updated', message: 'The role configuration was saved.' })
      setModal(null)
    }
  }

  const deleteRole = () => {
    if (!selectedRole) return
    setRoles((current) => current.filter((role) => role.id !== selectedRole.id))
    onActivity({
      user: 'Adaeze Okonkwo',
      activity: 'Permissions updated',
      module: 'User Management',
      description: `Deleted the ${selectedRole.name} custom role.`,
      ip: '102.89.34.12',
      status: 'Success',
    })
    toast({ title: 'Role deleted', message: `${selectedRole.name} was removed.` })
    setModal(null)
  }

  const systemCount = roles.filter((role) => role.type === 'System Role').length
  const customCount = roles.filter((role) => role.type === 'Custom Role').length

  return (
    <div className="flex flex-col gap-4">
      <UserManagementHeader
        tab={tab}
        onTabChange={onTabChange}
        title="Roles & Permissions"
        description="Define what users can view, create, edit, approve and manage across StockWise."
        actions={
          <Button
            variant="primary"
            size="default"
            icon={<Plus size={16} />}
            onClick={() => setModal({ kind: 'create' })}
          >
            Create Role
          </Button>
        }
      />

      <div className="grid grid-cols-3 gap-3">
        <SummaryCard label="Total Roles" value={roles.length} caption="Across the organisation" />
        <SummaryCard
          label="System Roles"
          value={systemCount}
          accent="success"
          caption="Protected by StockWise"
        />
        <SummaryCard
          label="Custom Roles"
          value={customCount}
          caption="Created for your organisation"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search roles by name or description"
          ariaLabel="Search roles"
          className="w-[320px] shrink-0"
        />
        <FilterSelect
          value={type}
          onChange={setType}
          ariaLabel="Filter by role type"
          placeholder="All Role Types"
          className="ml-auto w-[170px] shrink-0"
          options={[
            { value: 'System Role', label: 'System Role' },
            { value: 'Custom Role', label: 'Custom Role' },
          ]}
        />
      </div>

      <TableShell>
        <Table>
          <thead>
            <tr>
              <Th className="w-[24%]">Role Name</Th>
              <Th className="w-[28%]">Description</Th>
              <Th className="w-[14%]">Assigned Users</Th>
              <Th className="w-[13%]">Role Type</Th>
              <Th className="w-[13%]">Last Updated</Th>
              <Th className="w-[8%]" align="center">
                Actions
              </Th>
            </tr>
          </thead>
          <tbody>
            {pageRoles.length ? (
              pageRoles.map((role) => {
                const count = assignedCount(role.id)
                return (
                  <Tr key={role.id}>
                    <Td>
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] ${
                            role.type === 'System Role'
                              ? 'bg-[#E8F0EB] text-[#166534]'
                              : 'bg-[#F3F4F6] text-[#686868]'
                          }`}
                        >
                          {role.type === 'System Role' ? (
                            <ShieldCheck size={15} />
                          ) : (
                            <UserRound size={15} />
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-semibold text-[#1E1E1E]">
                            {role.name}
                          </span>
                          <span className="mt-0.5 flex items-center gap-1 text-[10.5px] text-[#989898]">
                            {role.type === 'System Role' ? (
                              <>
                                <Lock size={9} /> Protected
                              </>
                            ) : (
                              'Custom configuration'
                            )}
                          </span>
                        </span>
                      </div>
                    </Td>
                    <Td className="text-[12px] text-[#686868]">
                      <span className="block truncate" title={role.description}>
                        {role.description}
                      </span>
                    </Td>
                    <Td>
                      <span className="inline-flex items-center gap-1.5 text-[12px] text-[#4B4B4B]">
                        <Users size={13} className="text-[#989898]" />
                        {count} {count === 1 ? 'user' : 'users'}
                      </span>
                    </Td>
                    <Td>
                      <RoleTypeBadge type={role.type} />
                    </Td>
                    <Td className="text-[12px]">{role.updatedAt}</Td>
                    <Td align="center">
                      <ActionMenu
                        ariaLabel={`Actions for ${role.name}`}
                        trigger={<RowActionButton onClick={() => {}} />}
                        items={[
                          {
                            label: 'View Details',
                            icon: <Eye size={15} />,
                            onSelect: () => setModal({ kind: 'details', roleId: role.id }),
                          },
                          {
                            label: 'Edit Role',
                            icon: <Pencil size={15} />,
                            onSelect: () => setModal({ kind: 'edit', roleId: role.id }),
                          },
                          {
                            label: 'Delete Role',
                            icon:
                              role.type === 'System Role' ? (
                                <Lock size={15} />
                              ) : (
                                <Trash2 size={15} />
                              ),
                            tone: 'danger',
                            disabled: role.type === 'System Role',
                            hint: 'System roles cannot be deleted.',
                            onSelect: () => setModal({ kind: 'delete', roleId: role.id }),
                          },
                        ]}
                      />
                    </Td>
                  </Tr>
                )
              })
            ) : (
              <TableEmpty
                colSpan={6}
                title="No roles match your filters"
                description="Try a different role name or role type."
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
          itemLabel="roles"
        />
      </TableShell>

      <RoleFormModal
        open={modal?.kind === 'create' || modal?.kind === 'edit'}
        mode={modal?.kind === 'edit' ? 'edit' : 'create'}
        role={modal?.kind === 'edit' ? selectedRole : undefined}
        roles={roles}
        assignedCount={modal?.kind === 'edit' ? selectedAssigned : 0}
        onClose={() => setModal(null)}
        onSave={saveRole}
      />

      {selectedRole ? (
        <>
          <RoleDetailsModal
            open={modal?.kind === 'details'}
            role={selectedRole}
            assignedCount={selectedAssigned}
            onClose={() => setModal(null)}
            onEdit={() => setModal({ kind: 'edit', roleId: selectedRole.id })}
          />
          <DeleteRoleModal
            open={modal?.kind === 'delete'}
            role={selectedRole}
            assignedCount={selectedAssigned}
            onClose={() => setModal(null)}
            onConfirm={deleteRole}
          />
        </>
      ) : null}
    </div>
  )
}
