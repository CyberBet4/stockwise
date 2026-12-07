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

/* ------------------------------------------------------------------ */
/* Integration & Offline Sync Management                              */
/* ------------------------------------------------------------------ */

export type IntegrationTab =
  | 'Integration Overview'
  | 'Connected Integrations'
  | 'Sync Management'
  | 'Offline Sync Management'
  | 'Errors & Conflicts'
  | 'Device Management'
  | 'Sync Settings'

export const INTEGRATION_CATEGORIES = [
  'ERP Systems',
  'Hospital Management Systems',
  'Pharmacy Systems',
  'Accounting Systems',
  'Supplier Systems',
  'API Integrations',
] as const

export type IntegrationCategory = (typeof INTEGRATION_CATEGORIES)[number]

export type IntegrationStatus = 'Active' | 'Inactive' | 'Failed' | 'Connecting'

export interface IntegrationRecord {
  id: string
  name: string
  category: IntegrationCategory
  provider: string
  description: string
  endpoint: string
  status: IntegrationStatus
  lastSync: string | null
  frequency: string
  owner: string
  connectedAt: string
}

export type SyncDirection = 'Inbound' | 'Outbound' | 'Bidirectional'

export type SyncStatus = 'Successful' | 'Pending' | 'Failed' | 'In Progress'

export interface SyncActivity {
  id: string
  integrationId: string
  integrationName: string
  dataType: string
  direction: SyncDirection
  records: number
  date: string
  status: SyncStatus
  duration: string
  message: string
}

export type OfflineDeviceStatus = 'Pending' | 'Syncing' | 'Synced' | 'Conflict' | 'Offline'

export interface OfflineDevice {
  id: string
  name: string
  type: string
  assignedUser: string
  facility: string
  pendingRecords: number
  lastSync: string
  status: OfflineDeviceStatus
  storageUsed: number
  appVersion: string
}

export type DeviceStatus = 'Active' | 'Offline' | 'Revoked'

export interface DeviceRecord {
  id: string
  name: string
  type: string
  assignedUser: string
  facility: string
  lastSync: string
  registeredAt: string
  status: DeviceStatus
  os: string
  appVersion: string
  pendingRecords: number
}

export type SyncIssueType =
  | 'Sync Error'
  | 'Failed Record'
  | 'Duplicate Record'
  | 'Data Conflict'

export type SyncIssueStatus = 'Open' | 'Under Review' | 'Retrying' | 'Resolved'

export interface SyncIssue {
  id: string
  recordId: string
  source: string
  sourceType: 'Integration' | 'Device'
  type: SyncIssueType
  date: string
  status: SyncIssueStatus
  details: string
  affectedRecords: number
  resolution: string | null
}

export interface SyncSettings {
  automaticSync: boolean
  syncFrequency: string
  manualSyncAvailable: boolean
  offlineAccess: boolean
  offlineActivities: string[]
  notifySuccess: boolean
  notifyFailure: boolean
  notifyOfflineDevice: boolean
}

/* ------------------------------------------------------------------ */
/* Forecasting                                                        */
/* ------------------------------------------------------------------ */

export type ForecastingTab =
  | 'Forecasting Overview'
  | 'Demand Forecasting'
  | 'Stock Depletion Forecast'
  | 'Replenishment Forecast'
  | 'Expiry Forecast'
  | 'Forecast Reports'

export type ForecastGranularity = 'Daily' | 'Weekly' | 'Monthly'

export type ForecastPeriod = 'Next 7 days' | 'Next 30 days' | 'Next 90 days'

export type ForecastRisk = 'Critical' | 'High' | 'Medium' | 'Low'

export interface ForecastItem {
  id: string
  name: string
  sku: string
  category: string
  location: string
  unit: string
  currentStock: number
  avgDailyConsumption: number
  unitCost: number
  leadTimeDays: number
  safetyStock: number
  monthlyHistory: number[]
  updatedAt: string
}

export type ExpiryRisk = 'Expired' | 'Critical' | 'High' | 'Medium' | 'Low'

export interface ExpiryBatch {
  id: string
  itemName: string
  sku: string
  batch: string
  category: string
  location: string
  quantity: number
  unitCost: number
  expiryDate: string
  receivedAt: string
}

export type ReplenishmentStatus = 'Urgent' | 'Due Soon' | 'Planned' | 'Sufficient'

export type ForecastReportCategory =
  | 'Demand Forecast Report'
  | 'Stock Depletion Report'
  | 'Replenishment Forecast Report'
  | 'Expiry Forecast Report'
  | 'Forecast Accuracy Report'
