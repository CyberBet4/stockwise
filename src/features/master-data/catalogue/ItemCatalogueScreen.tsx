import { useEffect, useMemo, useState } from 'react'
import type React from 'react'
import { CheckCircle2, Eye, Medicine, Pencil, Plus, Tag, UserX } from '../../../components/ui/icons'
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
import { ITEM_TYPES } from '../../../data/masterData'
import { formatDate } from '../../../lib/utils'
import type {
  CatalogueItem,
  ItemCategory,
  ItemType,
  MasterDataTab,
  MeasurementUnit,
} from '../../../types'
import { ItemFormModal, type ItemFormValues } from './ItemFormModal'
import { ItemDetailsModal } from './ItemDetailsModal'
import {
  buildAppliedFilters,
  matchesSelected,
  useFilterState,
  usePagination,
} from '../masterDataUtils'

type ModalState =
  | { kind: 'add' }
  | { kind: 'edit'; itemId: string }
  | { kind: 'view'; itemId: string }
  | { kind: 'deactivate'; itemId: string }
  | { kind: 'activate'; itemId: string }
  | null

interface ItemCatalogueScreenProps {
  tab: MasterDataTab
  onTabChange: (tab: MasterDataTab) => void
  items: CatalogueItem[]
  categories: ItemCategory[]
  units: MeasurementUnit[]
  setItems: React.Dispatch<React.SetStateAction<CatalogueItem[]>>
}

export function ItemCatalogueScreen({
  tab,
  onTabChange,
  items,
  categories,
  units,
  setItems,
}: ItemCatalogueScreenProps) {
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState<ModalState>(null)
  const { selections, toggle } = useFilterState()

  const filterCategories = useMemo<FilterCategoryConfig[]>(
    () => [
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
      {
        value: 'category',
        label: 'Category',
        icon: <Tag size={15} />,
        options: categories.map((category) => {
          const parent = categories.find((entry) => entry.id === category.parentId)
          return {
            value: category.id,
            label: category.name,
            description: parent ? `Subcategory of ${parent.name}` : 'Parent category',
          }
        }),
        display: 'text',
        searchable: true,
        searchPlaceholder: 'Search categories',
        emptyMessage: 'No categories found.',
        panelWidth: 300,
      },
      {
        value: 'type',
        label: 'Item Type',
        icon: <Medicine size={15} />,
        options: ITEM_TYPES.map((type) => ({ value: type, label: type })),
        display: 'text',
        panelWidth: 245,
      },
      {
        value: 'unit',
        label: 'Unit of Measurement',
        icon: <Medicine size={15} />,
        options: units.map((unit) => ({
          value: unit.id,
          label: `${unit.name} (${unit.abbreviation})`,
          description: unit.classification,
        })),
        display: 'text',
        searchable: true,
        searchPlaceholder: 'Search units',
        emptyMessage: 'No units found.',
        panelWidth: 280,
      },
    ],
    [categories, units],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const status = selections.status
    const category = selections.category
    const type = selections.type
    const unit = selections.unit
    return items.filter((item) => {
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q)
      return (
        matchesQuery &&
        matchesSelected(status, item.status) &&
        matchesSelected(category, item.categoryId, item.subcategoryId ?? '') &&
        matchesSelected(type, item.type) &&
        matchesSelected(unit, item.baseUnitId, item.packagingUnitId ?? '')
      )
    })
  }, [items, query, selections])

  const { page, setPage, pageSize, setPageSize, pageRows } = usePagination(filtered)

  useEffect(() => {
    setPage(1)
  }, [query, selections, setPage])

  const chips = buildAppliedFilters(filterCategories, selections, toggle)
  const activeCount = items.filter((item) => item.status === 'Active').length
  const inactiveCount = items.filter((item) => item.status === 'Inactive').length

  const selectedItem = useMemo(() => {
    if (!modal || !('itemId' in modal)) return undefined
    return items.find((item) => item.id === modal.itemId)
  }, [modal, items])

  const saveItem = (values: ItemFormValues) => {
    if (modal?.kind === 'edit' && selectedItem) {
      setItems((current) =>
        current.map((item) =>
          item.id === selectedItem.id
            ? { ...item, ...values, updatedAt: new Date().toISOString() }
            : item,
        ),
      )
      toast({
        title: 'Item updated',
        message: `${values.name} was updated successfully.`,
      })
    } else {
      const newItem: CatalogueItem = {
        id: `item-${Date.now()}`,
        ...values,
        status: 'Active',
        updatedAt: new Date().toISOString(),
      }
      setItems((current) => [newItem, ...current])
      toast({
        title: 'Item added',
        message: `${values.name} is now available in the item catalogue.`,
      })
    }
    setModal(null)
  }

  const changeStatus = (status: CatalogueItem['status']) => {
    if (!selectedItem) return
    setItems((current) =>
      current.map((item) =>
        item.id === selectedItem.id
          ? { ...item, status, updatedAt: new Date().toISOString() }
          : item,
      ),
    )
    toast({
      title: status === 'Active' ? 'Item activated' : 'Item deactivated',
      message:
        status === 'Active'
          ? `${selectedItem.name} is available for inventory transactions again.`
          : `${selectedItem.name} can no longer be selected for new inventory transactions.`,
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
            Add Item
          </Button>
        }
      />

      <div className="grid grid-cols-4 gap-3">
        <SummaryCard label="Total Items" value={items.length} caption="Standard item records" />
        <SummaryCard
          label="Active Items"
          value={activeCount}
          accent="success"
          caption="Available for inventory"
        />
        <SummaryCard
          label="Inactive Items"
          value={inactiveCount}
          accent="warning"
          caption="Excluded from new transactions"
        />
        <SummaryCard
          label="Categories"
          value={categories.length}
          caption={`${categories.filter((entry) => !entry.parentId).length} parent categories`}
        />
      </div>

      <MasterDataToolbar
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search by item name or code"
        searchAriaLabel="Search items"
        searchWidth="w-[300px]"
        categories={filterCategories}
        selections={selections}
        onToggle={toggle}
        chips={chips}
        filterAriaLabel="Filter items"
      />

      <TableShell>
        <Table>
          <thead>
            <tr>
              <Th className="w-[21%]">Item Name</Th>
              <Th className="w-[13%]">Item Code / SKU</Th>
              <Th className="w-[14%]">Category</Th>
              <Th className="w-[11%]">Unit of Measurement</Th>
              <Th className="w-[12%]">Item Type</Th>
              <Th className="w-[10%]" align="center">
                Status
              </Th>
              <Th className="w-[12%]">Last Updated</Th>
              <Th className="w-[7%]" align="center">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {pageRows.length ? (
              pageRows.map((item) => {
                const category = categories.find((entry) => entry.id === item.categoryId)
                const subcategory = categories.find((entry) => entry.id === item.subcategoryId)
                const baseUnit = units.find((unit) => unit.id === item.baseUnitId)
                return (
                  <Tr key={item.id}>
                    <Td>
                      <button
                        type="button"
                        onClick={() => setModal({ kind: 'view', itemId: item.id })}
                        className="block w-full truncate text-left text-[13px] font-semibold text-[#1E1E1E] hover:text-[#166534]"
                        title={item.name}
                      >
                        {item.name}
                      </button>
                      <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                        {item.specifications || item.type}
                      </span>
                    </Td>
                    <Td className="text-[11.5px]">
                      <span className="block truncate" title={item.code}>
                        {item.code}
                      </span>
                    </Td>
                    <Td>
                      <span className="block truncate text-[12px] text-[#4B4B4B]">
                        {category?.name ?? '—'}
                      </span>
                      <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                        {subcategory?.name ?? 'No subcategory'}
                      </span>
                    </Td>
                    <Td>
                      <span className="block text-[12px] text-[#4B4B4B]">
                        {baseUnit?.abbreviation ?? '—'}
                      </span>
                      <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                        {baseUnit?.name ?? 'Not set'}
                      </span>
                    </Td>
                    <Td className="text-[12px] text-[#4B4B4B]">
                      <span className="block truncate">{item.type}</span>
                    </Td>
                    <Td align="center">
                      <StatusBadge status={item.status} />
                    </Td>
                    <Td className="text-[12px]">{formatDate(item.updatedAt)}</Td>
                    <Td align="center">
                      <ActionMenu
                        ariaLabel={`Actions for ${item.name}`}
                        trigger={<RowActionButton onClick={() => {}} />}
                        items={[
                          {
                            label: 'View Details',
                            icon: <Eye size={15} />,
                            onSelect: () => setModal({ kind: 'view', itemId: item.id }),
                          },
                          {
                            label: 'Edit Item',
                            icon: <Pencil size={15} />,
                            onSelect: () => setModal({ kind: 'edit', itemId: item.id }),
                          },
                          item.status === 'Active'
                            ? {
                                label: 'Deactivate Item',
                                icon: <UserX size={15} />,
                                tone: 'danger' as const,
                                onSelect: () =>
                                  setModal({ kind: 'deactivate', itemId: item.id }),
                              }
                            : {
                                label: 'Activate Item',
                                icon: <CheckCircle2 size={15} />,
                                onSelect: () =>
                                  setModal({ kind: 'activate', itemId: item.id }),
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
                title="No items match your filters"
                description="Try a different name, code, category or item type."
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
          itemLabel="items"
        />
      </TableShell>

      <ItemFormModal
        open={modal?.kind === 'add' || modal?.kind === 'edit'}
        mode={modal?.kind === 'edit' ? 'edit' : 'add'}
        item={modal?.kind === 'edit' ? selectedItem : undefined}
        items={items}
        categories={categories}
        units={units}
        onClose={() => setModal(null)}
        onSave={saveItem}
      />

      {selectedItem ? (
        <ItemDetailsModal
          open={modal?.kind === 'view'}
          item={selectedItem}
          categories={categories}
          units={units}
          onClose={() => setModal(null)}
          onEdit={() => setModal({ kind: 'edit', itemId: selectedItem.id })}
        />
      ) : null}

      <ConfirmModal
        open={modal?.kind === 'deactivate'}
        onClose={() => setModal(null)}
        onConfirm={() => changeStatus('Inactive')}
        title="Deactivate Item?"
        message={`${selectedItem?.name ?? 'This item'} will no longer be available for new requisitions, transfers or stock transactions. Existing records and history are retained.`}
        confirmLabel="Deactivate Item"
        tone="danger"
      />

      <ConfirmModal
        open={modal?.kind === 'activate'}
        onClose={() => setModal(null)}
        onConfirm={() => changeStatus('Active')}
        title="Activate Item?"
        message={`${selectedItem?.name ?? 'This item'} will be available for new inventory transactions across permitted facilities.`}
        confirmLabel="Activate Item"
        tone="success"
        icon="check"
      />
    </div>
  )
}
