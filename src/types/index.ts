export type UserStatus =
  | 'Active'
  | 'Inactive'
  | 'Pending Invitation'
  | 'Suspended'

export type RoleType = 'System Role' | 'Custom Role'

export const PERMISSION_MODULES = [
  'Dashboard',
  'Inventory',
  'Requisitions',
  'Transfers',
  'Procurement',
  'Suppliers',
  'Reports',
  'User Management',
  'Admin Settings',
] as const

export type PermissionModule = (typeof PERMISSION_MODULES)[number]

export const PERMISSION_ACTIONS = [
  'view',
  'create',
  'edit',
  'approve',
  'delete',
  'manage',
] as const

export type PermissionAction = (typeof PERMISSION_ACTIONS)[number]

export type Permissions = Record<PermissionModule, PermissionAction[]>

export interface Role {
  id: string
  name: string
  description: string
  type: RoleType
  permissions: Permissions
  updatedAt: string
}

export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  roleId: string
  primaryFacility: string | null
  additionalFacilities: string[]
  status: UserStatus
  dateAdded: string
  lastLogin: string
}

export interface Activity {
  id: string
  timestamp: string
  user: string
  activity: string
  module: string
  description: string
  ip: string
  status: 'Success' | 'Failed' | 'Warning'
  metadata?: { label: string; value: string }[]
}

export interface Facility {
  id: string
  name: string
  type: 'State Health Office' | 'Hospital' | 'Medical Store'
  location: string
}

export interface SecurityPolicies {
  minLength: number
  requireUppercase: boolean
  requireLowercase: boolean
  requireNumbers: boolean
  requireSymbols: boolean
  passwordExpiry: string
  mfaRequirement: string
  loginVerification: boolean
  sessionTimeout: string
  maxSessions: number
  maxFailedAttempts: number
  lockoutDuration: string
}

export type UserManagementTab =
  | 'Users'
  | 'Roles & Permissions'
  | 'Facility Access'
  | 'Activity Logs'
  | 'Security Policies'

export type AdminModule =
  | 'Master Data Management'
  | 'User Management'
  | 'Warehouse & Quality Management'
  | 'Inventory Intelligence & Action Management'
  | 'Integration & Offline Sync Management'

/* ------------------------------------------------------------------ */
/* Master Data Management                                              */
/* ------------------------------------------------------------------ */

export type MasterDataTab =
  | 'Item Catalogue'
  | 'Categories & Classifications'
  | 'Units of Measurement'
  | 'Organisation & Facilities'

export type RecordStatus = 'Active' | 'Inactive'

export type ItemType =
  | 'Medication'
  | 'Medical Supply'
  | 'Consumable'
  | 'Laboratory Reagent'
  | 'Equipment'

export interface CatalogueItem {
  id: string
  name: string
  code: string
  description: string
  type: ItemType
  categoryId: string
  subcategoryId: string | null
  baseUnitId: string
  packagingUnitId: string | null
  conversionFactor: number | null
  storageConditions: string
  specifications: string
  status: RecordStatus
  updatedAt: string
}

export interface ItemCategory {
  id: string
  name: string
  code: string
  parentId: string | null
  description: string
  status: RecordStatus
  updatedAt: string
}

export type UnitType = 'Base' | 'Packaging'

export type UnitClassification =
  | 'Quantity'
  | 'Volume'
  | 'Weight'
  | 'Length'
  | 'Temperature'

export interface MeasurementUnit {
  id: string
  name: string
  pluralName: string
  abbreviation: string
  type: UnitType
  classification: UnitClassification
  description: string
  status: RecordStatus
  updatedAt: string
}

export interface UnitConversion {
  id: string
  fromUnitId: string
  toUnitId: string
  factor: number
}

export type OrganisationType =
  | 'State Health Ministry'
  | 'Health Authority'
  | 'Private Health Provider'
  | 'Non-Governmental Organisation'

export interface OrganisationRecord {
  id: string
  name: string
  code: string
  type: OrganisationType
  location: string
  contactPerson: string
  phone: string
  email: string
  description: string
  updatedAt: string
}

export type RegisteredFacilityType =
  | 'Hospital'
  | 'Warehouse & Store'
  | 'Primary Health Centre'
  | 'Clinic'
  | 'State Health Office'

export interface RegisteredFacility {
  id: string
  name: string
  code: string
  type: RegisteredFacilityType
  organisationId: string
  parentFacilityId: string | null
  country: string
  state: string
  lga: string
  city: string
  address: string
  contactPerson: string
  phone: string
  email: string
  description: string
  status: RecordStatus
  assignedUsers: number
  updatedAt: string
}
