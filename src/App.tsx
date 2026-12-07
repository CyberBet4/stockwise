import { useState } from 'react'
import { AppShell } from './components/layout/AppShell'
import { ToastProvider, useToast } from './components/feedback/ToastProvider'
import { UserManagementPage } from './features/user-management/UserManagementPage'
import { MasterDataPage } from './features/master-data/MasterDataPage'
import { ForecastingPage } from './features/forecasting/ForecastingPage'
import { IntegrationPage } from './features/integrations/IntegrationPage'
import { ModulePlaceholder } from './features/placeholder/ModulePlaceholder'
import { FACILITIES, SEED_ACTIVITIES, SEED_ROLES, SEED_USERS, DEFAULT_SECURITY_POLICIES } from './data/seed'
import {
  SEED_CATEGORIES,
  SEED_CONVERSIONS,
  SEED_ITEMS,
  SEED_ORGANISATIONS,
  SEED_REGISTERED_FACILITIES,
  SEED_UNITS,
} from './data/masterData'
import type {
  Activity,
  CatalogueItem,
  ItemCategory,
  MasterDataTab,
  MeasurementUnit,
  OrganisationRecord,
  RegisteredFacility,
  Role,
  SecurityPolicies,
  UnitConversion,
  User,
  UserManagementTab,
  ForecastingTab,
  IntegrationTab,
} from './types'

function AppContent() {
  const { toast } = useToast()
  const [activeModule, setActiveModule] = useState<string>('User Management')
  const [userTab, setUserTab] = useState<UserManagementTab>('Users')
  const [masterTab, setMasterTab] = useState<MasterDataTab>('Item Catalogue')
  const [forecastingTab, setForecastingTab] = useState<ForecastingTab>('Forecasting Overview')
  const [integrationTab, setIntegrationTab] = useState<IntegrationTab>('Integration Overview')
  const [location, setLocation] = useState('Central Medical Store')
  const [users, setUsers] = useState<User[]>(SEED_USERS)
  const [roles, setRoles] = useState<Role[]>(SEED_ROLES)
  const [activities, setActivities] = useState<Activity[]>(SEED_ACTIVITIES)
  const [policies, setPolicies] = useState<SecurityPolicies>(DEFAULT_SECURITY_POLICIES)
  const [items, setItems] = useState<CatalogueItem[]>(SEED_ITEMS)
  const [categories, setCategories] = useState<ItemCategory[]>(SEED_CATEGORIES)
  const [units, setUnits] = useState<MeasurementUnit[]>(SEED_UNITS)
  const [conversions, setConversions] = useState<UnitConversion[]>(SEED_CONVERSIONS)
  const [organisations, setOrganisations] = useState<OrganisationRecord[]>(
    SEED_ORGANISATIONS,
  )
  const [registeredFacilities, setRegisteredFacilities] = useState<
    RegisteredFacility[]
  >(SEED_REGISTERED_FACILITIES)
  const [externalQuery, setExternalQuery] = useState('')
  const [externalQueryNonce, setExternalQueryNonce] = useState(0)

  const addActivity = (input: Omit<Activity, 'id' | 'timestamp'>) => {
    const entry: Activity = {
      ...input,
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
    }
    setActivities((current) => [entry, ...current])
  }

  const goToUserManagement = (tab: UserManagementTab = 'Users') => {
    setActiveModule('User Management')
    setUserTab(tab)
  }

  const handleNavigate = (label: string) => {
    if (label === 'Sign Out') {
      toast({
        title: 'Sign out is disabled in this prototype',
        message: 'Authentication is outside the scope of the User Management build.',
        tone: 'info',
      })
      return
    }
    setActiveModule(label)
  }

  const handleSearch = (query: string) => {
    setActiveModule('User Management')
    setUserTab('Users')
    setExternalQuery(query)
    setExternalQueryNonce((current) => current + 1)
  }

  const isUserManagement = activeModule === 'User Management'
  const isMasterData = activeModule === 'Master Data Management'
  const isForecasting = activeModule === 'Forecasting'
  const isIntegration = activeModule === 'Integration & Offline Sync Management'

  return (
    <AppShell
      activeModule={activeModule}
      onNavigate={handleNavigate}
      location={location}
      onLocationChange={setLocation}
      onSearch={handleSearch}
      onOpenActivityLogs={() => goToUserManagement('Activity Logs')}
      users={users}
    >
      {isUserManagement ? (
        <UserManagementPage
          tab={userTab}
          onTabChange={setUserTab}
          users={users}
          roles={roles}
          facilities={FACILITIES}
          activities={activities}
          policies={policies}
          setUsers={setUsers}
          setRoles={setRoles}
          setPolicies={setPolicies}
          onActivity={addActivity}
          externalQuery={externalQuery}
          externalQueryNonce={externalQueryNonce}
        />
      ) : isMasterData ? (
        <MasterDataPage
          tab={masterTab}
          onTabChange={setMasterTab}
          items={items}
          categories={categories}
          units={units}
          conversions={conversions}
          organisations={organisations}
          facilities={registeredFacilities}
          setItems={setItems}
          setCategories={setCategories}
          setUnits={setUnits}
          setConversions={setConversions}
          setOrganisations={setOrganisations}
          setFacilities={setRegisteredFacilities}
        />
      ) : isForecasting ? (
        <ForecastingPage tab={forecastingTab} onTabChange={setForecastingTab} />
      ) : isIntegration ? (
        <IntegrationPage tab={integrationTab} onTabChange={setIntegrationTab} />
      ) : (
        <ModulePlaceholder
          title={activeModule}
          onGoToUserManagement={() => goToUserManagement('Users')}
        />
      )}
    </AppShell>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  )
}
