import { useEffect, useMemo, useState } from 'react'
import type React from 'react'
import { CheckCircle2, Eye, Layers, Pencil, Plus, Tag, UserX } from '../../../components/ui/icons'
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
import { formatDate } from '../../../lib/utils'
import type { CatalogueItem, ItemCategory, MasterDataTab, RecordStatus } from '../../../types'
import { CategoryFormModal, type CategoryFormValues } from './CategoryFormModal'
import { CategoryDetailsModal } from './CategoryDetailsModal'
import {
  buildAppliedFilters,
  descendantCategoryIds,
  matchesSelected,
  useFilterState,
  usePagination,
} from '../masterDataUtils'

type ModalState =
  | { kind: 'add' }
  | { kind: 'edit'; categoryId: string }
  | { kind: 'view'; categoryId: string }
  | { kind: 'deactivate'; categoryId: string }
  | { kind: 'activate'; categoryId: string }
  | null

interface CategoriesScreenProps {
  tab: MasterDataTab
  onTabChange: (tab: MasterDataTab) => void
  categories: ItemCategory[]
  items: CatalogueItem[]
  setCategories: React.Dispatch<React.SetStateAction<ItemCategory[]>>
}

export function CategoriesScreen({
  tab,
  onTabChange,
  categories,
  items,
  setCategories,
}: CategoriesScreenProps) {
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState<ModalState>(null)
  const { selections, toggle } = useFilterState()

  const parentCategories = useMemo(
    () => categories.filter((category) => !category.parentId),
    [categories],
  )

  const itemCounts = useMemo(() => {
    const counts = new Map<string, number>()
    categories.forEach((category) => {
      const ids = descendantCategoryIds(categories, category.id)
      ids.add(category.id)
      counts.set(
        category.id,
        items.filter(
          (item) =>
            ids.has(item.categoryId) ||
            (item.subcategoryId ? ids.has(item.subcategoryId) : false),
        ).length,
      )
    })
    return counts
  }, [categories, items])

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
        value: 'parent',
        label: 'Parent Category',
        icon: <Layers size={15} />,
        options: parentCategories.map((category) => ({
          value: category.id,
          label: category.name,
          description: category.code,
        })),
        display: 'text',
        searchable: parentCategories.length > 8,
        searchPlaceholder: 'Search parent categories',
        emptyMessage: 'No parent categories found.',
        panelWidth: 280,
      },
    ],
    [parentCategories],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const status = selections.status
    const parent = selections.parent
    return categories.filter((category) => {
      const parentCategory = categories.find((entry) => entry.id === category.parentId)
      const matchesQuery =
        !q ||
        category.name.toLowerCase().includes(q) ||
        category.code.toLowerCase().includes(q) ||
        category.description.toLowerCase().includes(q) ||
        (parentCategory?.name ?? '').toLowerCase().includes(q)
      return (
        matchesQuery &&
        matchesSelected(status, category.status) &&
        matchesSelected(parent, category.parentId ?? '')
      )
    })
  }, [categories, query, selections])

  const { page, setPage, pageSize, setPageSize, pageRows } = usePagination(filtered)

  useEffect(() => {
    setPage(1)
  }, [query, selections, setPage])

  const chips = buildAppliedFilters(filterCategories, selections, toggle)

  const selectedCategory = useMemo(() => {
    if (!modal || !('categoryId' in modal)) return undefined
    return categories.find((category) => category.id === modal.categoryId)
  }, [modal, categories])

  const selectedChildren = selectedCategory
    ? categories.filter((entry) => entry.parentId === selectedCategory.id).length
    : 0
  const selectedLinkedItems = selectedCategory
    ? (itemCounts.get(selectedCategory.id) ?? 0)
    : 0

  const saveCategory = (values: CategoryFormValues) => {
    if (modal?.kind === 'edit' && selectedCategory) {
      setCategories((current) =>
        current.map((category) =>
          category.id === selectedCategory.id
            ? { ...category, ...values, updatedAt: new Date().toISOString() }
            : category,
        ),
      )
      toast({
        title: 'Category updated',
        message: `${values.name} was updated successfully.`,
      })
    } else {
      const newCategory: ItemCategory = {
        id: `cat-${Date.now()}`,
        ...values,
        updatedAt: new Date().toISOString(),
      }
      setCategories((current) => [newCategory, ...current])
      toast({
        title: 'Category added',
        message: `${values.name} is now available for item classification.`,
      })
    }
    setModal(null)
  }

  const changeStatus = (status: RecordStatus) => {
    if (!selectedCategory) return
    setCategories((current) =>
      current.map((category) =>
        category.id === selectedCategory.id
          ? { ...category, status, updatedAt: new Date().toISOString() }
          : category,
      ),
    )
    toast({
      title: status === 'Active' ? 'Category activated' : 'Category deactivated',
      message:
        status === 'Active'
          ? `${selectedCategory.name} is available for item classification again.`
          : `${selectedCategory.name} is hidden from new item records.`,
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
            Add Category
          </Button>
        }
      />

      <div className="grid grid-cols-4 gap-3">
        <SummaryCard label="Total Categories" value={categories.length} caption="All classifications" />
        <SummaryCard
          label="Parent Categories"
          value={parentCategories.length}
          accent="success"
          caption="Top-level groupings"
        />
        <SummaryCard
          label="Subcategories"
          value={categories.length - parentCategories.length}
          caption="Nested classifications"
        />
        <SummaryCard
          label="Inactive Categories"
          value={categories.filter((category) => category.status === 'Inactive').length}
          accent="warning"
          caption="Hidden from new records"
        />
      </div>

      <MasterDataToolbar
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search by category name or code"
        searchAriaLabel="Search categories"
        searchWidth="w-[310px]"
        categories={filterCategories}
        selections={selections}
        onToggle={toggle}
        chips={chips}
        filterAriaLabel="Filter categories"
      />

      <TableShell>
        <Table>
          <thead>
            <tr>
              <Th className="w-[22%]">Category Name</Th>
              <Th className="w-[11%]">Category Code</Th>
              <Th className="w-[16%]">Parent Category</Th>
              <Th className="w-[11%]" align="center">
                Subcategories
              </Th>
              <Th className="w-[8%]" align="center">
                Items
              </Th>
              <Th className="w-[10%]" align="center">
                Status
              </Th>
              <Th className="w-[13%]">Last Updated</Th>
              <Th className="w-[6%]" align="center">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {pageRows.length ? (
              pageRows.map((category) => {
                const parent = categories.find((entry) => entry.id === category.parentId)
                const childCount = categories.filter(
                  (entry) => entry.parentId === category.id,
                ).length
                return (
                  <Tr key={category.id}>
                    <Td>
                      <button
                        type="button"
                        onClick={() => setModal({ kind: 'view', categoryId: category.id })}
                        className="flex min-w-0 items-center gap-2.5 text-left"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#E8F0EB] text-[#166534]">
                          <Layers size={14} />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-semibold text-[#1E1E1E] hover:text-[#166534]">
                            {category.name}
                          </span>
                          <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                            {category.description}
                          </span>
                        </span>
                      </button>
                    </Td>
                    <Td className="text-[11.5px]">{category.code}</Td>
                    <Td className="text-[12px] text-[#4B4B4B]">
                      <span className="block truncate">{parent?.name ?? '—'}</span>
                    </Td>
                    <Td align="center" className="text-[12px]">
                      {childCount}
                    </Td>
                    <Td align="center" className="text-[12px]">
                      {itemCounts.get(category.id) ?? 0}
                    </Td>
                    <Td align="center">
                      <StatusBadge status={category.status} />
                    </Td>
                    <Td className="text-[12px]">{formatDate(category.updatedAt)}</Td>
                    <Td align="center">
                      <ActionMenu
                        ariaLabel={`Actions for ${category.name}`}
                        trigger={<RowActionButton onClick={() => {}} />}
                        items={[
                          {
                            label: 'View Details',
                            icon: <Eye size={15} />,
                            onSelect: () =>
                              setModal({ kind: 'view', categoryId: category.id }),
                          },
                          {
                            label: 'Edit Category',
                            icon: <Pencil size={15} />,
                            onSelect: () =>
                              setModal({ kind: 'edit', categoryId: category.id }),
                          },
                          category.status === 'Active'
                            ? {
                                label: 'Deactivate Category',
                                icon: <UserX size={15} />,
                                tone: 'danger' as const,
                                onSelect: () =>
                                  setModal({ kind: 'deactivate', categoryId: category.id }),
                              }
                            : {
                                label: 'Activate Category',
                                icon: <Tag size={15} />,
                                onSelect: () =>
                                  setModal({ kind: 'activate', categoryId: category.id }),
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
                title="No categories match your filters"
                description="Try a different name, code, status or parent category."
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
          itemLabel="categories"
        />
      </TableShell>

      <CategoryFormModal
        open={modal?.kind === 'add' || modal?.kind === 'edit'}
        mode={modal?.kind === 'edit' ? 'edit' : 'add'}
        category={modal?.kind === 'edit' ? selectedCategory : undefined}
        categories={categories}
        onClose={() => setModal(null)}
        onSave={saveCategory}
      />

      {selectedCategory ? (
        <CategoryDetailsModal
          open={modal?.kind === 'view'}
          category={selectedCategory}
          categories={categories}
          items={items}
          onClose={() => setModal(null)}
          onEdit={() => setModal({ kind: 'edit', categoryId: selectedCategory.id })}
        />
      ) : null}

      <ConfirmModal
        open={modal?.kind === 'deactivate'}
        onClose={() => setModal(null)}
        onConfirm={() => changeStatus('Inactive')}
        title="Deactivate Category?"
        message={`${selectedCategory?.name ?? 'This category'} will no longer be available when creating or updating item records.${
          selectedChildren
            ? ` Its ${selectedChildren} subcategor${selectedChildren === 1 ? 'y' : 'ies'} will also be hidden.`
            : ''
        }`}
        confirmLabel="Deactivate Category"
        tone="danger"
        disabled={selectedLinkedItems > 0}
      >
        {selectedLinkedItems > 0 ? (
          <div className="mt-3 w-full text-left">
            <NoticeBanner tone="warning" title={`${selectedLinkedItems} linked item${selectedLinkedItems === 1 ? '' : 's'}`}>
              Reassign or deactivate the linked catalogue items before deactivating this
              category. This protects existing item and inventory records.
            </NoticeBanner>
          </div>
        ) : null}
      </ConfirmModal>

      <ConfirmModal
        open={modal?.kind === 'activate'}
        onClose={() => setModal(null)}
        onConfirm={() => changeStatus('Active')}
        title="Activate Category?"
        message={`${selectedCategory?.name ?? 'This category'} will be available for item classification again.`}
        confirmLabel="Activate Category"
        tone="success"
        icon="check"
      />
    </div>
  )
}
