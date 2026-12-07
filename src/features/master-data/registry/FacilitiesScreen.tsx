import { useEffect, useMemo, useState } from 'react'
import type React from 'react'
import {
  Building2,
  CheckCircle2,
  Eye,
  Hospital,
  Pencil,
  Plus,
  UserX,
} from '../../../components/ui/icons'
import { MasterDataHeader } from '../MasterDataHeader'
import { MasterDataToolbar } from '../MasterDataToolbar'
import { SummaryCard } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { StatusBadge } from '../../../components/ui/Badge'
import { ActionMenu } from '../../../components/ui/ActionMenu'
import { ConfirmModal } from '../../../components/ui/ConfirmModal'
import { Table, TableEmpty, TableShell, Td, Th, Tr, RowActionButton } from '../../../components/tables/Table'
import { Pagination } from '../../../components/tables/Pagination'
import { useToast } from '../../../components/feedback/ToastProvider'
import type { FilterCategoryConfig } from '../../../components/filters/types'
import { FACILITY_TYPES } from '../../../data/masterData'
import type {
  MasterDataTab,
  OrganisationRecord,
  RecordStatus,
  RegisteredFacility,
} from '../../../types'
import { FacilityFormModal, type FacilityFormValues } from './FacilityFormModal'
import { FacilityDetailsModal } from './FacilityDetailsModal'
import {
  OrganisationFormModal,
  type OrganisationFormValues,
} from './OrganisationFormModal'
import { OrganisationDetailsModal } from './OrganisationDetailsModal'
import {
  buildAppliedFilters,
  matchesSelected,
  useFilterState,
  usePagination,
} from '../masterDataUtils'

type ModalState =
  | { kind: 'add-facility' }
  | { kind: 'edit-facility'; facilityId: string }
  | { kind: 'view-facility'; facilityId: string }
  | { kind: 'add-org' }
  | { kind: 'edit-org'; organisationId: string }
  | { kind: 'view-org'; organisationId: string }
  | { kind: 'deactivate'; facilityId: string }
  | { kind: 'activate'; facilityId: string }
  | null

interface FacilitiesScreenProps {
  tab: MasterDataTab
  onTabChange: (tab: MasterDataTab) => void
  facilities: RegisteredFacility[]
  organisations: OrganisationRecord[]
  setFacilities: React.Dispatch<React.SetStateAction<RegisteredFacility[]>>
  setOrganisations: React.Dispatch<React.SetStateAction<OrganisationRecord[]>>
}

export function FacilitiesScreen({
  tab,
  onTabChange,
  facilities,
  organisations,
  setFacilities,
  setOrganisations,
}: FacilitiesScreenProps) {
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState<ModalState>(null)
  const { selections, toggle } = useFilterState()

  const locations = useMemo(
    () =>
      Array.from(new Set(facilities.map((facility) => facility.city))).sort((a, b) =>
        a.localeCompare(b),
      ),
    [facilities],
  )

  const filterCategories = useMemo<FilterCategoryConfig[]>(
    () => [
      {
        value: 'type',
        label: 'Facility Type',
        icon: <Hospital size={15} />,
        options: FACILITY_TYPES.map((type) => ({ value: type, label: type })),
        display: 'text',
        panelWidth: 245,
      },
      {
        value: 'organisation',
        label: 'Parent Organisation',
        icon: <Building2 size={15} />,
        options: organisations.map((organisation) => ({
          value: organisation.id,
          label: organisation.name,
          description: organisation.code,
        })),
        display: 'text',
        searchable: organisations.length > 8,
        searchPlaceholder: 'Search organisations',
        emptyMessage: 'No organisations found.',
        panelWidth: 300,
      },
      {
        value: 'location',
        label: 'Location',
        icon: <Building2 size={15} />,
        options: locations.map((city) => ({ value: city, label: city })),
        display: 'text',
        searchable: true,
        searchPlaceholder: 'Search locations',
        emptyMessage: 'No locations found.',
        panelWidth: 240,
      },
      {
        value: 'status',
        label: 'Status',
        icon: <CheckCircle2 size={15} />,
        options: [
          { value: 'Active', label: 'Active', tone: 'success' },
          { value: 'Inactive', label: 'Inactive', tone: 'neutral' },
        ],
        display: 'status',
        panelWidth: 220,
      },
    ],
    [locations, organisations],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const type = selections.type
    const organisation = selections.organisation
    const location = selections.location
    const status = selections.status
    return facilities.filter((facility) => {
      const matchesQuery =
        !q ||
        facility.name.toLowerCase().includes(q) ||
        facility.code.toLowerCase().includes(q)
      return (
        matchesQuery &&
        matchesSelected(type, facility.type) &&
        matchesSelected(organisation, facility.organisationId) &&
        matchesSelected(location, facility.city) &&
        matchesSelected(status, facility.status)
      )
    })
  }, [facilities, query, selections])

  const { page, setPage, pageSize, setPageSize, pageRows } = usePagination(filtered)

  useEffect(() => {
    setPage(1)
  }, [query, selections, setPage])

  const chips = buildAppliedFilters(filterCategories, selections, toggle)

  const selectedFacility = useMemo(() => {
    if (!modal || !('facilityId' in modal)) return undefined
    return facilities.find((facility) => facility.id === modal.facilityId)
  }, [modal, facilities])

  const selectedOrganisation = useMemo(() => {
    if (!modal || !('organisationId' in modal)) return undefined
    return organisations.find(
      (organisation) => organisation.id === modal.organisationId,
    )
  }, [modal, organisations])

  const saveFacility = (values: FacilityFormValues) => {
    if (modal?.kind === 'edit-facility' && selectedFacility) {
      setFacilities((current) =>
        current.map((facility) =>
          facility.id === selectedFacility.id
            ? {
                ...facility,
                ...values,
                assignedUsers: facility.assignedUsers,
                updatedAt: new Date().toISOString(),
              }
            : facility,
        ),
      )
      toast({
        title: 'Facility updated',
        message: `${values.name} was updated successfully.`,
      })
    } else {
      const newFacility: RegisteredFacility = {
        id: `fac-${Date.now()}`,
        ...values,
        assignedUsers: 0,
        updatedAt: new Date().toISOString(),
      }
      setFacilities((current) => [newFacility, ...current])
      toast({
        title: 'Facility added',
        message: `${values.name} is now registered under the selected organisation.`,
      })
    }
    setModal(null)
  }

  const saveOrganisation = (values: OrganisationFormValues) => {
    if (modal?.kind === 'edit-org' && selectedOrganisation) {
      setOrganisations((current) =>
        current.map((organisation) =>
          organisation.id === selectedOrganisation.id
            ? { ...organisation, ...values, updatedAt: new Date().toISOString() }
            : organisation,
        ),
      )
      toast({
        title: 'Organisation updated',
        message: `${values.name} was updated successfully.`,
      })
    } else {
      const newOrganisation: OrganisationRecord = {
        id: `org-${Date.now()}`,
        ...values,
        updatedAt: new Date().toISOString(),
      }
      setOrganisations((current) => [newOrganisation, ...current])
      toast({
        title: 'Organisation added',
        message: `${values.name} is now available for facility registration.`,
      })
    }
    setModal(null)
  }

  const changeStatus = (status: RecordStatus) => {
    if (!selectedFacility) return
    setFacilities((current) =>
      current.map((facility) =>
        facility.id === selectedFacility.id
          ? { ...facility, status, updatedAt: new Date().toISOString() }
          : facility,
      ),
    )
    toast({
      title: status === 'Active' ? 'Facility activated' : 'Facility deactivated',
      message:
        status === 'Active'
          ? `${selectedFacility.name} is available for stock and user assignment again.`
          : `${selectedFacility.name} is hidden from new stock and user assignment records.`,
    })
    setModal(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <MasterDataHeader
        tab={tab}
        onTabChange={onTabChange}
        actions={
          <>
            <Button
              variant="secondary"
              size="default"
              icon={<Building2 size={15} />}
              onClick={() => setModal({ kind: 'add-org' })}
            >
              Add Organisation
            </Button>
            <Button
              variant="primary"
              size="default"
              icon={<Plus size={16} />}
              onClick={() => setModal({ kind: 'add-facility' })}
            >
              Add Facility
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-4 gap-3">
        <SummaryCard
          label="Total Facilities"
          value={facilities.length}
          caption={`${organisations.length} parent organisations`}
        />
        <SummaryCard
          label="Hospitals"
          value={facilities.filter((facility) => facility.type === 'Hospital').length}
          accent="success"
          caption="Secondary care facilities"
        />
        <SummaryCard
          label="Warehouses & Stores"
          value={
            facilities.filter((facility) => facility.type === 'Warehouse & Store').length
          }
          caption="Storage and distribution points"
        />
        <SummaryCard
          label="Inactive Facilities"
          value={
            facilities.filter((facility) => facility.status === 'Inactive').length
          }
          accent="warning"
          caption="Excluded from new records"
        />
      </div>

      <MasterDataToolbar
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search by facility name or code"
        searchAriaLabel="Search facilities"
        searchWidth="w-[310px]"
        categories={filterCategories}
        selections={selections}
        onToggle={toggle}
        chips={chips}
        filterAriaLabel="Filter facilities"
      />

      <TableShell>
        <Table>
          <thead>
            <tr>
              <Th className="w-[19%]">Facility Name</Th>
              <Th className="w-[13%]">Facility Code</Th>
              <Th className="w-[15%]">Facility Type</Th>
              <Th className="w-[16%]">Parent Organisation</Th>
              <Th className="w-[13%]">Location</Th>
              <Th className="w-[8%]" align="center">
                Assigned Users
              </Th>
              <Th className="w-[10%]" align="center">
                Status
              </Th>
              <Th className="w-[6%]" align="center">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {pageRows.length ? (
              pageRows.map((facility) => {
                const organisation = organisations.find(
                  (entry) => entry.id === facility.organisationId,
                )
                return (
                  <Tr key={facility.id}>
                    <Td>
                      <button
                        type="button"
                        onClick={() =>
                          setModal({ kind: 'view-facility', facilityId: facility.id })
                        }
                        className="flex min-w-0 items-center gap-2.5 text-left"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#E8F0EB] text-[#166534]">
                          {facility.type === 'Hospital' ? (
                            <Hospital size={14} />
                          ) : (
                            <Building2 size={14} />
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-semibold text-[#1E1E1E] hover:text-[#166534]">
                            {facility.name}
                          </span>
                          <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                            {facility.address}
                          </span>
                        </span>
                      </button>
                    </Td>
                    <Td className="text-[11.5px]">
                      <span className="block truncate" title={facility.code}>
                        {facility.code}
                      </span>
                    </Td>
                    <Td className="text-[12px] text-[#4B4B4B]">
                      <span className="block truncate">{facility.type}</span>
                    </Td>
                    <Td>
                      <button
                        type="button"
                        onClick={() =>
                          organisation
                            ? setModal({
                                kind: 'view-org',
                                organisationId: organisation.id,
                              })
                            : undefined
                        }
                        className="block max-w-full truncate text-left text-[12px] font-medium text-[#4B4B4B] hover:text-[#166534] hover:underline"
                        title={organisation?.name}
                      >
                        {organisation?.name ?? '—'}
                      </button>
                    </Td>
                    <Td className="text-[12px] text-[#4B4B4B]">
                      <span className="block truncate">
                        {facility.city}, {facility.state}
                      </span>
                    </Td>
                    <Td align="center" className="text-[12px]">
                      {facility.assignedUsers}
                    </Td>
                    <Td align="center">
                      <StatusBadge status={facility.status} />
                    </Td>
                    <Td align="center">
                      <ActionMenu
                        ariaLabel={`Actions for ${facility.name}`}
                        trigger={<RowActionButton onClick={() => {}} />}
                        items={[
                          {
                            label: 'View Details',
                            icon: <Eye size={15} />,
                            onSelect: () =>
                              setModal({
                                kind: 'view-facility',
                                facilityId: facility.id,
                              }),
                          },
                          {
                            label: 'Edit Facility',
                            icon: <Pencil size={15} />,
                            onSelect: () =>
                              setModal({
                                kind: 'edit-facility',
                                facilityId: facility.id,
                              }),
                          },
                          facility.status === 'Active'
                            ? {
                                label: 'Deactivate Facility',
                                icon: <UserX size={15} />,
                                tone: 'danger' as const,
                                onSelect: () =>
                                  setModal({
                                    kind: 'deactivate',
                                    facilityId: facility.id,
                                  }),
                              }
                            : {
                                label: 'Activate Facility',
                                icon: <CheckCircle2 size={15} />,
                                onSelect: () =>
                                  setModal({
                                    kind: 'activate',
                                    facilityId: facility.id,
                                  }),
                              },
                        ]}
                      />
                    </Td>
                  </Tr>
                )
              })
            ) : (
              <TableEmpty
                colSpan={8}
                title="No facilities match your filters"
                description="Try a different name, code, facility type or location."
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
          itemLabel="facilities"
        />
      </TableShell>

      <FacilityFormModal
        open={modal?.kind === 'add-facility' || modal?.kind === 'edit-facility'}
        mode={modal?.kind === 'edit-facility' ? 'edit' : 'add'}
        facility={modal?.kind === 'edit-facility' ? selectedFacility : undefined}
        facilities={facilities}
        organisations={organisations}
        onClose={() => setModal(null)}
        onSave={saveFacility}
      />

      {selectedFacility ? (
        <FacilityDetailsModal
          open={modal?.kind === 'view-facility'}
          facility={selectedFacility}
          facilities={facilities}
          organisations={organisations}
          onClose={() => setModal(null)}
          onEdit={() =>
            setModal({ kind: 'edit-facility', facilityId: selectedFacility.id })
          }
        />
      ) : null}

      <OrganisationFormModal
        open={modal?.kind === 'add-org' || modal?.kind === 'edit-org'}
        mode={modal?.kind === 'edit-org' ? 'edit' : 'add'}
        organisation={modal?.kind === 'edit-org' ? selectedOrganisation : undefined}
        organisations={organisations}
        onClose={() => setModal(null)}
        onSave={saveOrganisation}
      />

      {selectedOrganisation ? (
        <OrganisationDetailsModal
          open={modal?.kind === 'view-org'}
          organisation={selectedOrganisation}
          facilities={facilities}
          onClose={() => setModal(null)}
          onEdit={() =>
            setModal({
              kind: 'edit-org',
              organisationId: selectedOrganisation.id,
            })
          }
        />
      ) : null}

      <ConfirmModal
        open={modal?.kind === 'deactivate'}
        onClose={() => setModal(null)}
        onConfirm={() => changeStatus('Inactive')}
        title="Deactivate Facility?"
        message={`${selectedFacility?.name ?? 'This facility'} will no longer be available for new stock movements, requisitions or user assignments. Existing records and history are retained.`}
        confirmLabel="Deactivate Facility"
        tone="danger"
      />

      <ConfirmModal
        open={modal?.kind === 'activate'}
        onClose={() => setModal(null)}
        onConfirm={() => changeStatus('Active')}
        title="Activate Facility?"
        message={`${selectedFacility?.name ?? 'This facility'} will be available for stock movements, requisitions and user assignments again.`}
        confirmLabel="Activate Facility"
        tone="success"
        icon="check"
      />
    </div>
  )
}
