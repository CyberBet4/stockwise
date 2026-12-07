import React, { useMemo, useState } from 'react'
import { AlertTriangle, Eye, ShieldAlert } from '../../components/ui/icons'
import { ForecastingHeader } from './ForecastingHeader'
import { SummaryCard } from '../../components/layout/PageHeader'
import { StatusBadge } from '../../components/ui/Badge'
import { SearchInput, FilterSelect } from '../../components/ui/Field'
import { Button } from '../../components/ui/Button'
import { ActionMenu } from '../../components/ui/ActionMenu'
import { Table, TableEmpty, TableShell, Td, Th, Tr, RowActionButton } from '../../components/tables/Table'
import { Pagination } from '../../components/tables/Pagination'
import { LineChart } from '../../components/charts/Charts'
import type { ChartSeries } from '../../components/charts/Charts'
import { FORECAST_CATEGORIES, FORECAST_LOCATIONS, SEED_FORECAST_ITEMS } from '../../data/forecasting'
import type { ForecastRisk, ForecastingTab } from '../../types'
import {
  addDays,
  daysRemaining,
  formatDays,
  formatLongDate,
  formatNumber,
  predictedStockoutDate,
  REFERENCE_DATE,
  stockRisk,
  RISK_ORDER,
} from './forecastingUtils'
import { SectionCard } from '../integrations/shared'
import { ForecastItemDetailsModal } from './ForecastModals'

interface StockDepletionScreenProps {
  onOpenTab: (tab: ForecastingTab) => void
}

const RISK_OPTIONS: ForecastRisk[] = ['Critical', 'High', 'Medium', 'Low']
const SERIES_TONES = ['danger', 'warning', 'brand', 'info', 'violet', 'teal'] as const

export function StockDepletionScreen({ onOpenTab }: StockDepletionScreenProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const [risk, setRisk] = useState('')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const pageSize = 8

  const items = SEED_FORECAST_ITEMS

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...items]
      .filter((item) => {
        const matchesQuery = !q || item.name.toLowerCase().includes(q) || item.sku.toLowerCase().includes(q)
        const matchesCategory = !category || item.category === category
        const matchesLocation = !location || item.location === location
        const matchesRisk = !risk || stockRisk(item) === risk
        return matchesQuery && matchesCategory && matchesLocation && matchesRisk
      })
      .sort((a, b) => daysRemaining(a) - daysRemaining(b))
  }, [items, query, category, location, risk])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const selected = items.find((item) => item.id === selectedId)

  const atRiskCount = items.filter((item) => ['Critical', 'High'].includes(stockRisk(item))).length
  const fastDepleting = items.filter((item) => daysRemaining(item) <= 15).length
  const stockouts30 = items.filter((item) => daysRemaining(item) <= 30).length
  const averageDays =
    items.reduce((total, item) => total + Math.min(daysRemaining(item), 90), 0) /
    Math.max(items.length, 1)

  const chartItems = useMemo(
    () =>
      [...items]
        .filter((item) => daysRemaining(item) <= 30)
        .sort((a, b) => daysRemaining(a) - daysRemaining(b))
        .slice(0, 6),
    [items],
  )
  const chartLabels = Array.from({ length: 11 }, (_, index) =>
    index === 0
      ? 'Today'
      : addDays(REFERENCE_DATE, index * 3).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
        }),
  )
  const chartSeries: ChartSeries[] = chartItems.map((item, index) => ({
    label: item.name,
    tone: SERIES_TONES[index % SERIES_TONES.length],
    values: chartLabels.map((_, point) => {
      const days = point * 3
      const remaining = item.currentStock - item.avgDailyConsumption * days
      return Math.round(Math.max(0, (remaining / item.currentStock) * 100))
    }),
  }))

  return (
    <div className="flex flex-col gap-4">
      <ForecastingHeader
        tab="Stock Depletion Forecast"
        onTabChange={onOpenTab}
        actions={
          <Button
            variant="secondary"
            size="default"
            icon={<ShieldAlert size={15} />}
            onClick={() => onOpenTab('Replenishment Forecast')}
          >
            Plan Replenishment
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <SummaryCard label="Items Forecasted" value={items.length} caption="Current inventory items" />
        <SummaryCard
          label="Items at Risk of Stockout"
          value={atRiskCount}
          accent="danger"
          caption="Critical or high risk"
        />
        <SummaryCard
          label="Fast-Depleting Items"
          value={fastDepleting}
          accent="danger"
          caption="15 days of stock or less"
        />
        <SummaryCard
          label="Predicted Stockouts"
          value={stockouts30}
          accent="warning"
          caption="Within the next 30 days"
        />
        <SummaryCard
          label="Average Days Remaining"
          value={formatDays(averageDays)}
          caption="Across all forecast items"
        />
      </div>

      <SectionCard
        title="Stock Availability Forecast"
        description="Projected stock remaining as a percentage of current stock over the next 30 days."
        bodyClassName="px-4 pb-4 pt-3"
      >
        {chartItems.length ? (
          <>
            <LineChart
              labels={chartLabels}
              series={chartSeries}
              height={236}
              valueFormatter={(value) => `${value}%`}
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#989898]">
              <span>Top {chartItems.length} items by depletion risk</span>
              <span>Assumes average daily consumption continues unchanged</span>
            </div>
          </>
        ) : (
          <p className="py-10 text-center text-[12px] text-[#989898]">
            No items are projected to deplete within 30 days.
          </p>
        )}
      </SectionCard>

      <div className="flex flex-wrap items-end gap-3 rounded-[12px] border border-[#E2E8F0] bg-white p-3">
        <SearchInput
          value={query}
          onChange={(value) => {
            setQuery(value)
            setPage(1)
          }}
          placeholder="Search by item or SKU"
          ariaLabel="Search depletion forecast"
          className="w-[260px]"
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
          className="w-[180px]"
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
          className="w-[180px]"
        />
        <FilterSelect
          value={risk}
          onChange={(value) => {
            setRisk(value)
            setPage(1)
          }}
          options={RISK_OPTIONS.map((value) => ({ value, label: value }))}
          placeholder="All risk levels"
          ariaLabel="Filter by risk level"
          className="w-[160px]"
        />
      </div>

      <TableShell>
        <Table>
          <thead>
            <tr>
              <Th className="w-[22%]">Item Name</Th>
              <Th className="w-[12%]">SKU</Th>
              <Th className="w-[11%]">Current Stock</Th>
              <Th className="w-[13%]">Avg. Daily Use</Th>
              <Th className="w-[12%]">Days Remaining</Th>
              <Th className="w-[14%]">Predicted Stockout</Th>
              <Th className="w-[10%]" align="center">
                Risk Status
              </Th>
              <Th className="w-[6%]" align="center">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {pageRows.length ? (
              pageRows.map((item) => (
                <Tr key={item.id}>
                  <Td>
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className="block max-w-full truncate text-left text-[12.5px] font-semibold text-[#1E1E1E] hover:text-[#166534]"
                      title={item.name}
                    >
                      {item.name}
                    </button>
                    <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                      {item.category} · {item.location}
                    </span>
                  </Td>
                  <Td className="text-[11.5px]">
                    <span className="block truncate">{item.sku}</span>
                  </Td>
                  <Td className="text-[12px]">
                    {formatNumber(item.currentStock)} <span className="text-[10px]">{item.unit}</span>
                  </Td>
                  <Td className="text-[12px]">
                    {formatNumber(item.avgDailyConsumption, item.avgDailyConsumption < 10 ? 1 : 0)}{' '}
                    <span className="text-[10px]">{item.unit}/day</span>
                  </Td>
                  <Td className="text-[12.5px] font-semibold text-[#1E1E1E]">
                    {formatDays(daysRemaining(item))}
                  </Td>
                  <Td className="whitespace-nowrap text-[11.5px]">
                    {formatLongDate(predictedStockoutDate(item))}
                  </Td>
                  <Td align="center">
                    <StatusBadge status={stockRisk(item)} />
                  </Td>
                  <Td align="center">
                    <ActionMenu
                      ariaLabel={`Actions for ${item.name}`}
                      trigger={<RowActionButton onClick={() => {}} />}
                      items={[
                        {
                          label: 'View Details',
                          icon: <Eye size={15} />,
                          onSelect: () => setSelectedId(item.id),
                        },
                      ]}
                    />
                  </Td>
                </Tr>
              ))
            ) : (
              <TableEmpty
                colSpan={8}
                title="No items match your filters"
                description="Try a different item, category, location or risk level."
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

      <div className="flex items-start gap-2.5 rounded-[12px] border border-[#BFDBFE] bg-[#EFF6FF] p-3 text-[#1D4ED8]">
        <AlertTriangle size={15} className="mt-0.5 shrink-0" />
        <p className="text-[11px] leading-[1.5]">
          Depletion estimates assume current stock divided by average daily consumption from
          recorded history. Deliveries, stock transfers and seasonal changes are not applied. Risk
          bands: critical ≤7 days, high ≤15 days, medium ≤30 days, low &gt;30 days.
        </p>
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
