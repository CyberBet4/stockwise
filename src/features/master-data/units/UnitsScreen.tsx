import { useEffect, useMemo, useState } from 'react'
import type React from 'react'
import {
  CheckCircle2,
  Exchange,
  Eye,
  Pencil,
  Plus,
  Ruler,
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
import { NoticeBanner } from '../shared'
import type { FilterCategoryConfig } from '../../../components/filters/types'
import {
  UNIT_CLASSIFICATIONS,
  UNIT_TYPES,
} from '../../../data/masterData'
import type {
  CatalogueItem,
  MasterDataTab,
  MeasurementUnit,
  RecordStatus,
  UnitConversion,
} from '../../../types'
import { UnitFormModal, type UnitFormValues } from './UnitFormModal'
import { UnitDetailsModal } from './UnitDetailsModal'
import { ConversionModal, type ConversionFormValues } from './ConversionModal'
import {
  buildAppliedFilters,
  getConversion,
  matchesSelected,
  unitRuleLabel,
  useFilterState,
  usePagination,
} from '../masterDataUtils'

type ModalState =
  | { kind: 'add' }
  | { kind: 'edit'; unitId: string }
  | { kind: 'view'; unitId: string }
  | { kind: 'convert'; unitId: string }
  | { kind: 'deactivate'; unitId: string }
  | { kind: 'activate'; unitId: string }
  | null

interface UnitsScreenProps {
  tab: MasterDataTab
  onTabChange: (tab: MasterDataTab) => void
  units: MeasurementUnit[]
  conversions: UnitConversion[]
  items: CatalogueItem[]
  setUnits: React.Dispatch<React.SetStateAction<MeasurementUnit[]>>
  setConversions: React.Dispatch<React.SetStateAction<UnitConversion[]>>
}

export function UnitsScreen({
  tab,
  onTabChange,
  units,
  conversions,
  items,
  setUnits,
  setConversions,
}: UnitsScreenProps) {
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState<ModalState>(null)
  const { selections, toggle } = useFilterState()

  const filterCategories = useMemo<FilterCategoryConfig[]>(
    () => [
      {
        value: 'type',
        label: 'Unit Type',
        icon: <Ruler size={15} />,
        options: UNIT_TYPES.map((type) => ({ value: type, label: `${type} Unit` })),
        display: 'text',
        panelWidth: 220,
      },
      {
        value: 'classification',
        label: 'Unit Classification',
        icon: <Ruler size={15} />,
        options: UNIT_CLASSIFICATIONS.map((classification) => ({
          value: classification,
          label: classification,
        })),
        display: 'text',
        panelWidth: 245,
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
    [],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const type = selections.type
    const classification = selections.classification
    const status = selections.status
    return units.filter((unit) => {
      const matchesQuery =
        !q ||
        unit.name.toLowerCase().includes(q) ||
        unit.abbreviation.toLowerCase().includes(q) ||
        unit.description.toLowerCase().includes(q)
      return (
        matchesQuery &&
        matchesSelected(type, unit.type) &&
        matchesSelected(classification, unit.classification) &&
        matchesSelected(status, unit.status)
      )
    })
  }, [units, query, selections])

  const { page, setPage, pageSize, setPageSize, pageRows } = usePagination(filtered)

  useEffect(() => {
    setPage(1)
  }, [query, selections, setPage])

  const chips = buildAppliedFilters(filterCategories, selections, toggle)

  const selectedUnit = useMemo(() => {
    if (!modal || !('unitId' in modal)) return undefined
    return units.find((unit) => unit.id === modal.unitId)
  }, [modal, units])

  const usageCount = selectedUnit
    ? items.filter(
        (item) =>
          item.baseUnitId === selectedUnit.id || item.packagingUnitId === selectedUnit.id,
      ).length
    : 0

  const saveUnit = (values: UnitFormValues) => {
    if (modal?.kind === 'edit' && selectedUnit) {
      setUnits((current) =>
        current.map((unit) =>
          unit.id === selectedUnit.id
            ? { ...unit, ...values, updatedAt: new Date().toISOString() }
            : unit,
        ),
      )
      if (values.type === 'Base') {
        setConversions((current) =>
          current.filter((conversion) => conversion.fromUnitId !== selectedUnit.id),
        )
      }
      toast({
        title: 'Unit updated',
        message: `${values.name} was updated successfully.`,
      })
    } else {
      const newUnit: MeasurementUnit = {
        id: `unit-${Date.now()}`,
        ...values,
        status: 'Active',
        updatedAt: new Date().toISOString(),
      }
      setUnits((current) => [newUnit, ...current])
      toast({
        title: 'Unit added',
        message: `${values.name} is now available for item measurement.`,
      })
    }
    setModal(null)
  }

  const saveConversion = (values: ConversionFormValues) => {
    const existing = getConversion(values.fromUnitId, conversions)
    setConversions((current) => [
      ...current.filter(
        (conversion) => conversion.fromUnitId !== values.fromUnitId,
      ),
      {
        id: existing?.id ?? `conv-${Date.now()}`,
        ...values,
      },
    ])
    setUnits((current) =>
      current.map((unit) =>
        unit.id === values.fromUnitId
          ? { ...unit, type: 'Packaging', updatedAt: new Date().toISOString() }
          : unit,
      ),
    )
    const from = units.find((unit) => unit.id === values.fromUnitId)
    const to = units.find((unit) => unit.id === values.toUnitId)
    toast({
      title: 'Conversion saved',
      message: `1 ${from?.name ?? 'unit'} = ${values.factor.toLocaleString()} ${
        values.factor === 1 ? to?.name : to?.pluralName
      } is now the active conversion rule.`,
    })
    setModal(null)
  }

  const changeStatus = (status: RecordStatus) => {
    if (!selectedUnit) return
    setUnits((current) =>
      current.map((unit) =>
        unit.id === selectedUnit.id
          ? { ...unit, status, updatedAt: new Date().toISOString() }
          : unit,
      ),
    )
    toast({
      title: status === 'Active' ? 'Unit activated' : 'Unit deactivated',
      message:
        status === 'Active'
          ? `${selectedUnit.name} is available for item measurement again.`
          : `${selectedUnit.name} is hidden from new item records.`,
    })
    setModal(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <MasterDataHeader
        tab={tab}
        onTabChange={onTabChange}
        actions={
          <Button
            variant="primary"
            size="default"
            icon={<Plus size={16} />}
            onClick={() => setModal({ kind: 'add' })}
          >
            Add Unit
          </Button>
        }
      />

      <div className="grid grid-cols-4 gap-3">
        <SummaryCard label="Total Units" value={units.length} caption="Measurement records" />
        <SummaryCard
          label="Base Units"
          value={units.filter((unit) => unit.type === 'Base').length}
          accent="success"
          caption="Smallest tracked measure"
        />
        <SummaryCard
          label="Packaging Units"
          value={units.filter((unit) => unit.type === 'Packaging').length}
          caption="Supplier pack measures"
        />
        <SummaryCard
          label="Inactive Units"
          value={units.filter((unit) => unit.status === 'Inactive').length}
          accent="warning"
          caption="Hidden from new records"
        />
      </div>

      <MasterDataToolbar
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search by unit name or abbreviation"
        searchAriaLabel="Search units"
        searchWidth="w-[320px]"
        categories={filterCategories}
        selections={selections}
        onToggle={toggle}
        chips={chips}
        filterAriaLabel="Filter units"
      />

      <TableShell>
        <Table>
          <thead>
            <tr>
              <Th className="w-[20%]">Unit Name</Th>
              <Th className="w-[10%]">Abbreviation</Th>
              <Th className="w-[12%]">Unit Type</Th>
              <Th className="w-[14%]">Unit Classification</Th>
              <Th className="w-[24%]">Conversion Rule</Th>
              <Th className="w-[11%]" align="center">
                Status
              </Th>
              <Th className="w-[9%]" align="center">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {pageRows.length ? (
              pageRows.map((unit) => {
                const rule = unitRuleLabel(unit, units, conversions)
                return (
                  <Tr key={unit.id}>
                    <Td>
                      <button
                        type="button"
                        onClick={() => setModal({ kind: 'view', unitId: unit.id })}
                        className="flex min-w-0 items-center gap-2.5 text-left"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#E8F0EB] text-[#166534]">
                          <Ruler size={14} />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-semibold text-[#1E1E1E] hover:text-[#166534]">
                            {unit.name}
                          </span>
                          <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                            {unit.description}
                          </span>
                        </span>
                      </button>
                    </Td>
                    <Td className="text-[12px] text-[#4B4B4B]">{unit.abbreviation}</Td>
                    <Td className="text-[12px] text-[#4B4B4B]">{unit.type}</Td>
                    <Td className="text-[12px] text-[#4B4B4B]">{unit.classification}</Td>
                    <Td className="text-[12px]">
                      <span
                        className={`block truncate ${
                          rule === 'Not configured' ? 'text-[#A16207]' : 'text-[#4B4B4B]'
                        }`}
                        title={rule}
                      >
                        {rule}
                      </span>
                    </Td>
                    <Td align="center">
                      <StatusBadge status={unit.status} />
                    </Td>
                    <Td align="center">
                      <ActionMenu
                        ariaLabel={`Actions for ${unit.name}`}
                        trigger={<RowActionButton onClick={() => {}} />}
                        items={[
                          {
                            label: 'View Details',
                            icon: <Eye size={15} />,
                            onSelect: () => setModal({ kind: 'view', unitId: unit.id }),
                          },
                          {
                            label: 'Edit Unit',
                            icon: <Pencil size={15} />,
                            onSelect: () => setModal({ kind: 'edit', unitId: unit.id }),
                          },
                          {
                            label: 'Configure Conversion',
                            icon: <Exchange size={15} />,
                            onSelect: () => setModal({ kind: 'convert', unitId: unit.id }),
                          },
                          unit.status === 'Active'
                            ? {
                                label: 'Deactivate Unit',
                                icon: <UserX size={15} />,
                                tone: 'danger' as const,
                                onSelect: () =>
                                  setModal({ kind: 'deactivate', unitId: unit.id }),
                              }
                            : {
                                label: 'Activate Unit',
                                icon: <CheckCircle2 size={15} />,
                                onSelect: () =>
                                  setModal({ kind: 'activate', unitId: unit.id }),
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
                title="No units match your filters"
                description="Try a different name, abbreviation, unit type or classification."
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
          itemLabel="units"
        />
      </TableShell>

      <UnitFormModal
        open={modal?.kind === 'add' || modal?.kind === 'edit'}
        mode={modal?.kind === 'edit' ? 'edit' : 'add'}
        unit={modal?.kind === 'edit' ? selectedUnit : undefined}
        units={units}
        onClose={() => setModal(null)}
        onSave={saveUnit}
      />

      {selectedUnit ? (
        <UnitDetailsModal
          open={modal?.kind === 'view'}
          unit={selectedUnit}
          units={units}
          conversions={conversions}
          items={items}
          onClose={() => setModal(null)}
          onEdit={() => setModal({ kind: 'edit', unitId: selectedUnit.id })}
        />
      ) : null}

      {selectedUnit ? (
        <ConversionModal
          open={modal?.kind === 'convert'}
          unit={selectedUnit}
          units={units}
          conversions={conversions}
          onClose={() => setModal(null)}
          onSave={saveConversion}
        />
      ) : null}

      <ConfirmModal
        open={modal?.kind === 'deactivate'}
        onClose={() => setModal(null)}
        onConfirm={() => changeStatus('Inactive')}
        title="Deactivate Unit?"
        message={`${selectedUnit?.name ?? 'This unit'} will no longer be available when creating or updating item records. Existing records keep their recorded unit.`}
        confirmLabel="Deactivate Unit"
        tone="danger"
      >
        {usageCount > 0 ? (
          <div className="mt-3 w-full text-left">
            <NoticeBanner
              tone="warning"
              title={`${usageCount} item${usageCount === 1 ? '' : 's'} reference this unit`}
            >
              Deactivating it will not change existing items, but those items must be
              updated before the unit can be used again.
            </NoticeBanner>
          </div>
        ) : null}
      </ConfirmModal>

      <ConfirmModal
        open={modal?.kind === 'activate'}
        onClose={() => setModal(null)}
        onConfirm={() => changeStatus('Active')}
        title="Activate Unit?"
        message={`${selectedUnit?.name ?? 'This unit'} will be available for item measurement again.`}
        confirmLabel="Activate Unit"
        tone="success"
        icon="check"
      />
    </div>
  )
}
