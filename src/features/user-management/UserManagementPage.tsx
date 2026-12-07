import React from 'react'
import { UsersScreen } from './users/UsersScreen'
import { RolesScreen } from './roles/RolesScreen'
import { FacilityAccessScreen } from './facilities/FacilityAccessScreen'
import { ActivityLogsScreen } from './activity/ActivityLogsScreen'
import { SecurityPoliciesScreen } from './security/SecurityPoliciesScreen'
import type {
  Activity,
  Facility,
  Role,
  SecurityPolicies,
  User,
  UserManagementTab,
} from '../../types'

interface UserManagementPageProps {
  tab: UserManagementTab
  onTabChange: (tab: UserManagementTab) => void
  users: User[]
  roles: Role[]
  facilities: Facility[]
  activities: Activity[]
  policies: SecurityPolicies
  setUsers: React.Dispatch<React.SetStateAction<User[]>>
  setRoles: React.Dispatch<React.SetStateAction<Role[]>>
  setPolicies: React.Dispatch<React.SetStateAction<SecurityPolicies>>
  onActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => void
  externalQuery: string
  externalQueryNonce: number
}

export function UserManagementPage({
  tab,
  onTabChange,
  users,
  roles,
  facilities,
  activities,
  policies,
  setUsers,
  setRoles,
  setPolicies,
  onActivity,
  externalQuery,
  externalQueryNonce,
}: UserManagementPageProps) {
  if (tab === 'Users') {
    return (
      <UsersScreen
        users={users}
        roles={roles}
        facilities={facilities}
        activities={activities}
        tab={tab}
        onTabChange={onTabChange}
        setUsers={setUsers}
        onActivity={onActivity}
        externalQuery={externalQuery}
        externalQueryNonce={externalQueryNonce}
      />
    )
  }

  if (tab === 'Roles & Permissions') {
    return (
      <RolesScreen
        roles={roles}
        users={users}
        tab={tab}
        onTabChange={onTabChange}
        setRoles={setRoles}
        onActivity={onActivity}
      />
    )
  }

  if (tab === 'Facility Access') {
    return (
      <FacilityAccessScreen
        users={users}
        roles={roles}
        facilities={facilities}
        tab={tab}
        onTabChange={onTabChange}
        setUsers={setUsers}
        onActivity={onActivity}
      />
    )
  }

  if (tab === 'Activity Logs') {
    return (
      <ActivityLogsScreen
        activities={activities}
        users={users}
        tab={tab}
        onTabChange={onTabChange}
      />
    )
  }

  return (
    <SecurityPoliciesScreen
      policies={policies}
      setPolicies={setPolicies}
      tab={tab}
      onTabChange={onTabChange}
      onActivity={onActivity}
    />
  )
}
