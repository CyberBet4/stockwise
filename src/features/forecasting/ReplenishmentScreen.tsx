import React, { useMemo, useState } from 'react'
import { CheckCircle2, Eye, Filter, Plus, RefreshCw } from '../../components/ui/icons'
import { ForecastingHeader } from './ForecastingHeader'
import { SummaryCard } from '../../components/layout/PageHeader'
import { StatusBadge } from '../../components/ui/Badge'
import { SearchInput, FilterSelect } from '../../components/ui/Field'
import { Button } from '../../components/ui/Button'
import { ActionMenu } from '../../components/ui/ActionMenu'
import { Table, TableEmpty, TableShell, Td, Th, Tr, RowActionButton } from '../../components/tables/Table'
import { Pagination } from '../../components/tables/Pagination'
import { useToast } from '../../components/feedback/ToastProvider'
import { FORECAST_CATEGORIES, FORECAST_LOCATIONS, SEED_FORECAST_ITEMS } from '../../data/forecasting'
import type { ForecastingTab } from '../../types'
import {
  expectedDeliveryDate,
  forecastDemand,
  formatCompactCurrency,
  formatCurrency,
  formatLongDate,
  formatNumber,
  recommendedReorderDate,
  replenishmentStatus,
  suggestedReorderQuantity,
} from './forecastingUtils'
import { SectionCard } from '../integrations/shared'
import { ForecastItemDetailsModal } from './ForecastModals'

interface ReplenishmentScreenProps {
  planned: string[]
  onTogglePlanned: (itemId: string) => void
  onOpenTab: (tab: ForecastingTab) => void
}

const STATUS_OPTIONS = ['Urgent', 'Due Soon', 'Planned', 'Sufficient']
const STATUS_PRIORITY: Record<string, number> = {
  Urgent: 0,
  'Due Soon': 1,
  Planned: 2,
  Sufficient: 3,
}

export function ReplenishmentScreen({
  planned,
  onTogglePlanned,
  onOpenTab,
}: ReplenishmentScreenProps) {
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const pageSize = 8

  const items = SEED_FORECAST_ITEMS

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...items]
      .map((item) => ({
        item,
        plannedItem: planned.includes(item.id),
        quantity: suggestedReorderQuantity(item),
        reorderDate: recommendedReorderDate(item),
        deliveryDate: expectedDeliveryDate(item),
        demand: forecastDemand(item, item.leadTimeDays),
        status: replenishmentStatus(item, planned.includes(item.id)),
      }))
      .filter((row) => {
        const matchesQuery =
          !q || row.item.name.toLowerCase().includes(q) || row.item.sku.toLowerCase().includes(q)
        const matchesCategory = !category || row.item.category === category
        const matchesLocation = !location || row.item.location === location
        const matchesStatus = !status || row.status === status
        return matchesQuery && matchesCategory && matchesLocation && matchesStatus
      })
      .sort(
        (a, b) =>
          STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status] ||
          a.reorderDate.getTime() - b.reorderDate.getTime(),
      )
  }, [items, query, category, location, status, planned])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const selected = items.find((item) => item.id === selectedId)

  const needing = items.filter((item) => suggestedReorderQuantity(item) > 0)
  const urgent = needing.filter(
    (item) => replenishmentStatus(item, planned.includes(item.id)) === 'Urgent',
  )
  const totalQuantity = needing.reduce((total, item) => total + suggestedReorderQuantity(item), 0)
  const safetyGap = items.reduce(
    (total, item) => total + Math.max(0, item.safetyStock - item.currentStock),
    0,
  )
  const procurementValue = needing.reduce(
    (total, item) => total + suggestedReorderQuantity(item) * item.unitCost,
    0,
  )

  const togglePlan = (itemId: string) => {
    const item = items.find((entry) => entry.id === itemId)
    onTogglePlanned(itemId)
    const nowPlanned = !planned.includes(itemId)
    toast({
      title: nowPlanned ? 'Added to replenishment plan' : 'Removed from replenishment plan',
      message: item
        ? nowPlanned
          ? `${item.name} was added to the draft replenishment plan.`
          : `${item.name} was removed from the draft replenishment plan.`
        : 'The replenishment plan was updated.',
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <ForecastingHeader
        tab="Replenishment Forecast"
        onTabChange={onOpenTab}
        actions={
          <>
            <Button
              variant="secondary"
              size="default"
              icon={<RefreshCw size={15} />}
              onClick={() => onOpenTab('Demand Forecasting')}
            >
              View Demand
            </Button>
            <Button
              variant="primary"
              size="default"
              icon={<Filter size={15} />}
              onClick={() => setStatus('Urgent')}
            >
              Show Urgent
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <SummaryCard
          label="Items Needing Replenishment"
          value={needing.length}
          accent="warning"
          caption="Suggested reorder quantity above zero"
        />
        <SummaryCard
          label="Urgent Reorders"
          value={urgent.length}
          accent="danger"
          caption="Reorder required within 2 days"
        />
        <SummaryCard
          label="Suggested Reorder Quantity"
          value={formatNumber(totalQuantity)}
          caption="Across all items"
        />
        <SummaryCard
          label="Safety Stock Gap"
          value={formatNumber(safetyGap)}
          caption="Units below safety stock"
        />
        <SummaryCard
          label="Estimated Procurement Value"
          value={formatCompactCurrency(procurementValue)}
          caption="Suggested quantities at unit cost"
        />
      </div>

      <SectionCard
        title="Replenishment Planning"
        description="Reorder dates use forecast demand during lead time plus safety stock."
        bodyClassName=""
      >
        <div className="flex flex-wrap items-end gap-3 border-b border-[#EFEFF3] p-3">
          <SearchInput
            value={query}
            onChange={(value) => {
              setQuery(value)
              setPage(1)
            }}
            placeholder="Search by item or SKU"
            ariaLabel="Search replenishment forecast"
            className="w-[250px]"
          />
          <FilterSelect
            value={category}
            onChange={(value) => {
              setCategory(value)
              setPage(1)
            }}
            options={FORECAST_CATEGORIES.map((value) => ({ value, label: value }))}
            placeholder="All categories"
            ariaLabel="Filter by category"
            className="w-[175px]"
          />
          <FilterSelect
            value={location}
            onChange={(value) => {
              setLocation(value)
              setPage(1)
            }}
            options={FORECAST_LOCATIONS.map((value) => ({ value, label: value }))}
            placeholder="All locations"
            ariaLabel="Filter by location"
            className="w-[175px]"
          />
          <FilterSelect
            value={status}
            onChange={(value) => {
              setStatus(value)
              setPage(1)
            }}
            options={STATUS_OPTIONS.map((value) => ({ value, label: value }))}
            placeholder="All statuses"
            ariaLabel="Filter by replenishment status"
            className="w-[160px]"
          />
        </div>

        <div className="overflow-x-auto">
          <TableShell className="rounded-none border-0">
            <Table>
              <thead>
                <tr>
                  <Th className="w-[21%]">Item Name</Th>
                  <Th className="w-[10%]">Current Stock</Th>
                  <Th className="w-[13%]">Forecasted Demand</Th>
                  <Th className="w-[14%]">Suggested Reorder Qty</Th>
                  <Th className="w-[13%]">Reorder Date</Th>
                  <Th className="w-[13%]">Expected Delivery</Th>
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
                  pageRows.map((row) => (
                    <Tr key={row.item.id}>
                      <Td>
                        <button
                          type="button"
                          onClick={() => setSelectedId(row.item.id)}
                          className="block max-w-full truncate text-left text-[12.5px] font-semibold text-[#1E1E1E] hover:text-[#166534]"
                          title={row.item.name}
                        >
                          {row.item.name}
                        </button>
                        <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                          {row.item.sku} · {row.item.location}
                        </span>
                      </Td>
                      <Td className="text-[12px]">
                        {formatNumber(row.item.currentStock)}{' '}
                        <span className="text-[10px]">{row.item.unit}</span>
                      </Td>
                      <Td className="text-[12px]">
                        {formatNumber(row.demand)}{' '}
                        <span className="text-[10px]">{row.item.unit}</span>
                        <span className="mt-0.5 block text-[10px] text-[#989898]">
                          {row.item.leadTimeDays} day lead time
                        </span>
                      </Td>
                      <Td className="text-[12.5px] font-semibold text-[#1E1E1E]">
                        {row.quantity > 0 ? formatNumber(row.quantity) : '—'}
                        {row.quantity > 0 ? (
                          <span className="text-[10px] font-medium"> {row.item.unit}</span>
                        ) : null}
                      </Td>
                      <Td className="whitespace-nowrap text-[11.5px]">
                        {row.quantity > 0 ? formatLongDate(row.reorderDate) : '—'}
                      </Td>
                      <Td className="whitespace-nowrap text-[11.5px]">
                        {row.quantity > 0 ? formatLongDate(row.deliveryDate) : '—'}
                      </Td>
                      <Td align="center">
                        <StatusBadge status={row.status} />
                      </Td>
                      <Td align="center">
                        <ActionMenu
                          ariaLabel={`Actions for ${row.item.name}`}
                          trigger={<RowActionButton onClick={() => {}} />}
                          items={[
                            {
                              label: 'View Details',
                              icon: <Eye size={15} />,
                              onSelect: () => setSelectedId(row.item.id),
                            },
                            ...(row.quantity > 0
                              ? [
                                  {
                                    label: row.plannedItem
                                      ? 'Remove from Plan'
                                      : 'Add to Replenishment Plan',
                                    icon: row.plannedItem ? (
                                      <CheckCircle2 size={15} />
                                    ) : (
                                      <Plus size={15} />
                                    ),
                                    onSelect: () => togglePlan(row.item.id),
                                  },
                                ]
                              : []),
                          ]}
                        />
                      </Td>
                    </Tr>
                  ))
                ) : (
                  <TableEmpty
                    colSpan={8}
                    title="No items match your filters"
                    description="Try a different item, category, location or status."
                  />
                )}
              </tbody>
            </Table>
            <Pagination
              page={safePage}
              pageSize={pageSize}
              total={filtered.length}
              onPageChange={setPage}
              itemLabel="items"
            />
          </TableShell>
        </div>
      </SectionCard>

      <div className="flex flex-wrap items-center gap-4 rounded-[12px] border border-[#EEEFF2] bg-white px-4 py-3 text-[11px] text-[#686868]">
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 size={13} className="text-[#166534]" />
          {planned.length} item{planned.length === 1 ? '' : 's'} in the draft replenishment plan
        </span>
        <span className="inline-flex items-center gap-1.5">
          <RefreshCw size={13} className="text-[#989898]" />
          Suggested quantity = demand during lead time + safety stock − current stock
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Filter size={13} className="text-[#989898]" />
          Estimated value {formatCurrency(procurementValue)}
        </span>
      </div>

      {selected ? (
        <ForecastItemDetailsModal
          open={Boolean(selectedId)}
          item={selected}
          onClose={() => setSelectedId(null)}
        />
      ) : null}
    </div>
  )
}
