import React, { useMemo, useState } from 'react'
import { Eye, TrendingUp } from '../../components/ui/icons'
import { ForecastingHeader } from './ForecastingHeader'
import { SummaryCard } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { FilterSelect } from '../../components/ui/Field'
import { SecondaryTabs } from '../../components/ui/SecondaryTabs'
import { ActionMenu } from '../../components/ui/ActionMenu'
import { Table, TableEmpty, TableShell, Td, Th, Tr, RowActionButton } from '../../components/tables/Table'
import { Pagination } from '../../components/tables/Pagination'
import { LineChart, BarChart } from '../../components/charts/Charts'
import {
  FORECAST_CATEGORIES,
  FORECAST_LOCATIONS,
  FORECAST_PERIODS,
  SEED_FORECAST_ITEMS,
  seasonFactor,
} from '../../data/forecasting'
import type { ForecastGranularity, ForecastingTab } from '../../types'
import {
  buildDemandChart,
  forecastDemand,
  formatNumber,
  historicalDemand,
  periodDays,
} from './forecastingUtils'
import { SectionCard, EmptyState } from '../integrations/shared'
import { ForecastItemDetailsModal } from './ForecastModals'

interface DemandForecastingScreenProps {
  onOpenTab: (tab: ForecastingTab) => void
}

const GRANULARITIES: ForecastGranularity[] = ['Daily', 'Weekly', 'Monthly']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function DemandForecastingScreen({ onOpenTab }: DemandForecastingScreenProps) {
  const [itemId, setItemId] = useState('')
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const [period, setPeriod] = useState<string>('Next 30 days')
  const [granularity, setGranularity] = useState<ForecastGranularity>('Monthly')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const pageSize = 8

  const allItems = SEED_FORECAST_ITEMS

  const filtered = useMemo(
    () =>
      allItems.filter((item) => {
        if (itemId && item.id !== itemId) return false
        if (category && item.category !== category) return false
        if (location && item.location !== location) return false
        return true
      }),
    [allItems, itemId, category, location],
  )

  const itemOptions = useMemo(
    () =>
      allItems
        .filter((item) => (!category || item.category === category) && (!location || item.location === location))
        .map((item) => ({ value: item.id, label: item.name })),
    [allItems, category, location],
  )

  const days = periodDays(period)
  const forecastTotal = filtered.reduce((total, item) => total + forecastDemand(item, days), 0)
  const historicalTotal = filtered.reduce((total, item) => total + historicalDemand(item, days), 0)
  const change =
    historicalTotal > 0 ? ((forecastTotal - historicalTotal) / historicalTotal) * 100 : 0
  const averageDaily = days > 0 ? forecastTotal / days : 0

  const chart = useMemo(
    () => buildDemandChart(filtered, granularity, period),
    [filtered, granularity, period],
  )

  const seasonalProfile = useMemo(() => {
    const categories = category ? [category] : [...new Set(filtered.map((item) => item.category))]
    return MONTHS.map((month, index) => {
      if (!categories.length) return { label: month, value: 100 }
      const average =
        categories.reduce((total, entry) => {
          const date = new Date(2026, index, 1)
          return total + seasonFactor(entry, date)
        }, 0) / categories.length
      return { label: month, value: Math.round(average * 100) }
    })
  }, [category, filtered])

  const rows = useMemo(
    () =>
      [...filtered]
        .map((item) => {
          const forecast = forecastDemand(item, days)
          const history = historicalDemand(item, days)
          const delta = history > 0 ? ((forecast - history) / history) * 100 : 0
          return { item, forecast, history, delta }
        })
        .sort((a, b) => b.forecast - a.forecast),
    [filtered, days],
  )

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const pageRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize)
  const selected = allItems.find((item) => item.id === selectedId)

  const resetFilters = () => {
    setItemId('')
    setCategory('')
    setLocation('')
    setPeriod('Next 30 days')
    setGranularity('Monthly')
    setPage(1)
  }

  return (
    <div className="flex flex-col gap-4">
      <ForecastingHeader
        tab="Demand Forecasting"
        onTabChange={onOpenTab}
        actions={
          <Button
            variant="secondary"
            size="default"
            icon={<TrendingUp size={15} />}
            onClick={() => onOpenTab('Forecast Reports')}
          >
            Demand Report
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <SummaryCard
          label="Forecasted Demand"
          value={formatNumber(forecastTotal)}
          accent="success"
          caption={`${period.toLowerCase()} · ${filtered.length} items`}
        />
        <SummaryCard
          label="Historical Consumption"
          value={formatNumber(historicalTotal)}
          caption="Previous period of equal length"
        />
        <SummaryCard
          label="Average Daily Demand"
          value={formatNumber(averageDaily, averageDaily < 10 ? 1 : 0)}
          caption="Predicted units per day"
        />
        <SummaryCard
          label="Demand Change"
          value={`${change >= 0 ? '+' : ''}${change.toFixed(1)}%`}
          accent={change >= 0 ? 'warning' : 'success'}
          caption="Predicted vs historical"
        />
        <SummaryCard
          label="Items Included"
          value={filtered.length}
          caption="After applying filters"
        />
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-[12px] border border-[#E2E8F0] bg-white p-3">
        <FilterSelect
          value={itemId}
          onChange={(value) => {
            setItemId(value)
            setPage(1)
          }}
          options={itemOptions}
          placeholder="All items"
          ariaLabel="Filter by item"
          className="w-[210px]"
        />
        <FilterSelect
          value={category}
          onChange={(value) => {
            setCategory(value)
            setItemId('')
            setPage(1)
          }}
          options={FORECAST_CATEGORIES.map((value) => ({ value, label: value }))}
          placeholder="All categories"
          ariaLabel="Filter by category"
          className="w-[190px]"
        />
        <FilterSelect
          value={location}
          onChange={(value) => {
            setLocation(value)
            setItemId('')
            setPage(1)
          }}
          options={FORECAST_LOCATIONS.map((value) => ({ value, label: value }))}
          placeholder="All locations"
          ariaLabel="Filter by location"
          className="w-[190px]"
        />
        <FilterSelect
          value={period}
          onChange={(value) => {
            setPeriod(value || 'Next 30 days')
            setPage(1)
          }}
          options={FORECAST_PERIODS.map((value) => ({ value, label: value }))}
          placeholder="Forecast period"
          ariaLabel="Forecast period"
          className="w-[160px]"
        />
        <Button variant="ghost" size="small" onClick={resetFilters}>
          Reset
        </Button>
        <div className="ml-auto text-[10.5px] leading-[1.4] text-[#989898]">
          Reference date 07 Dec 2026
          <br />
          {period} · {chart.granularityLabel.toLowerCase()} view
        </div>
      </div>

      {filtered.length ? (
        <>
          <SectionCard
            title="Historical Consumption vs Predicted Demand"
            description={`${chart.granularityLabel} totals for the selected items. Predicted demand is a sample projection.`}
            actions={
              <SecondaryTabs
                tabs={GRANULARITIES}
                value={granularity}
                onChange={(value) => setGranularity(value)}
                ariaLabel="Demand forecast granularity"
              />
            }
            bodyClassName="px-4 pb-4 pt-3"
          >
            <LineChart
              labels={chart.labels}
              height={250}
              valueFormatter={(value) => formatNumber(value)}
              series={[
                {
                  label: 'Historical consumption',
                  values: chart.historical,
                  tone: 'brand',
                  area: true,
                },
                {
                  label: 'Predicted demand',
                  values: chart.forecast,
                  tone: 'warning',
                  dashed: true,
                },
              ]}
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#989898]">
              <span>{chart.windowLabel} · units consumed</span>
              <span>Forecast period: {period} · date range from 07 Dec 2026</span>
            </div>
          </SectionCard>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <SectionCard
              className="xl:col-span-2"
              title="Demand Forecast by Item"
              description="Forecast and historical quantities for the selected period."
              bodyClassName="overflow-x-auto"
            >
              <TableShell className="rounded-none border-0">
                <Table>
                  <thead>
                    <tr>
                      <Th className="w-[30%]">Item</Th>
                      <Th className="w-[15%]">Historical</Th>
                      <Th className="w-[15%]">Forecast</Th>
                      <Th className="w-[14%]">Change</Th>
                      <Th className="w-[14%]" align="center">
                        Trend
                      </Th>
                      <Th className="w-[8%]" align="center">
                        <span className="sr-only">Actions</span>
                      </Th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageRows.length ? (
                      pageRows.map(({ item, forecast, history, delta }) => (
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
                              {item.sku} · {item.location}
                            </span>
                          </Td>
                          <Td className="text-[12px]">
                            {formatNumber(history)} <span className="text-[10px]">{item.unit}</span>
                          </Td>
                          <Td className="text-[12px] font-semibold text-[#1E1E1E]">
                            {formatNumber(forecast)} <span className="text-[10px] font-medium">{item.unit}</span>
                          </Td>
                          <Td className={`text-[12px] ${delta >= 0 ? 'text-[#A16207]' : 'text-[#166534]'}`}>
                            {delta >= 0 ? '+' : ''}
                            {delta.toFixed(1)}%
                          </Td>
                          <Td align="center">
                            <Badge
                              tone={delta > 10 ? 'warning' : delta < -10 ? 'info' : 'success'}
                            >
                              {delta > 10 ? 'Rising' : delta < -10 ? 'Declining' : 'Stable'}
                            </Badge>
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
                      <TableEmpty colSpan={6} />
                    )}
                  </tbody>
                </Table>
                <Pagination
                  page={safePage}
                  pageSize={pageSize}
                  total={rows.length}
                  onPageChange={setPage}
                  itemLabel="items"
                />
              </TableShell>
            </SectionCard>

            <SectionCard
              title="Seasonal Demand Patterns"
              description="Index by month for the selected categories (100 = average)."
              bodyClassName="px-4 pb-4 pt-3"
            >
              <BarChart
                labels={seasonalProfile.map((entry) => entry.label)}
                values={seasonalProfile.map((entry) => entry.value)}
                tone="teal"
                height={190}
                showValues
              />
              <div className="mt-2 space-y-1 text-[10.5px] text-[#989898]">
                <p>Values above 100 indicate periods of above-average demand.</p>
                <p>
                  Seasonal indices are illustrative and applied only to predicted demand, not
                  historical values.
                </p>
              </div>
            </SectionCard>
          </div>
        </>
      ) : (
        <SectionCard title="Demand Forecast" description="No items match the selected filters.">
          <EmptyState
            icon={<TrendingUp size={20} />}
            title="No items to forecast"
            description="Try a different item, category or location to view demand forecasts."
            action={
              <Button variant="secondary" size="small" onClick={resetFilters}>
                Reset Filters
              </Button>
            }
          />
        </SectionCard>
      )}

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
