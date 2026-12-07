import React, { useMemo, useState } from 'react'
import { Info, Save } from '../../components/ui/icons'
import { ForecastingHeader } from './ForecastingHeader'
import { SummaryCard } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { Badge, StatusBadge } from '../../components/ui/Badge'
import { FilterSelect, Input } from '../../components/ui/Field'
import { SecondaryTabs } from '../../components/ui/SecondaryTabs'
import { Table, TableEmpty, TableShell, Td, Th, Tr } from '../../components/tables/Table'
import { Pagination } from '../../components/tables/Pagination'
import { useToast } from '../../components/feedback/ToastProvider'
import {
  FORECAST_LOCATIONS,
  SEED_EXPIRY_BATCHES,
  SEED_FORECAST_ITEMS,
} from '../../data/forecasting'
import type { ForecastReportCategory, ForecastingTab } from '../../types'
import {
  accuracyBacktest,
  daysRemaining,
  diffDays,
  downloadCsv,
  expiryAtRiskQuantity,
  expiryDaysUntil,
  expiryPotentialLoss,
  expiryRisk,
  formatCompactCurrency,
  formatCurrency,
  formatDays,
  formatLongDate,
  formatNumber,
  forecastDemand,
  historicalDemand,
  REFERENCE_DATE,
  suggestedReorderQuantity,
  recommendedReorderDate,
  expectedDeliveryDate,
  replenishmentStatus,
  stockRisk,
  toIsoDate,
  addDays,
} from './forecastingUtils'
import { SectionCard } from '../integrations/shared'

const REPORT_CATEGORIES: ForecastReportCategory[] = [
  'Demand Forecast Report',
  'Stock Depletion Report',
  'Replenishment Forecast Report',
  'Expiry Forecast Report',
  'Forecast Accuracy Report',
]

const DATE_PRESETS: Record<string, number> = {
  'Last 7 days': 7,
  'Last 30 days': 30,
  'Last 90 days': 90,
  'Last 6 months': 180,
}

type ReportCell = string | number | { badge: string; label?: string }

interface ReportColumn {
  label: string
  width?: string
  align?: 'left' | 'center' | 'right'
}

interface ReportRow {
  cells: ReportCell[]
}

interface ReportSummary {
  label: string
  value: string | number
  caption: string
  accent?: 'default' | 'success' | 'warning' | 'danger'
}

function cellText(cell: ReportCell) {
  if (typeof cell === 'object') return cell.label ?? cell.badge
  return String(cell)
}

interface ForecastReportsScreenProps {
  onOpenTab: (tab: ForecastingTab) => void
}

export function ForecastReportsScreen({ onOpenTab }: ForecastReportsScreenProps) {
  const { toast } = useToast()
  const [category, setCategory] = useState<ForecastReportCategory>('Demand Forecast Report')
  const [location, setLocation] = useState('')
  const [datePreset, setDatePreset] = useState('Last 30 days')
  const [customFrom, setCustomFrom] = useState('2026-11-08')
  const [customTo, setCustomTo] = useState('2026-12-07')
  const [page, setPage] = useState(1)
  const pageSize = 10

  const items = SEED_FORECAST_ITEMS
  const batches = SEED_EXPIRY_BATCHES

  const reportDays = useMemo(() => {
    if (datePreset === 'Custom range') {
      const from = new Date(`${customFrom}T00:00:00`)
      const to = new Date(`${customTo}T00:00:00`)
      const days = diffDays(from, to) + 1
      return days > 0 ? days : 30
    }
    return DATE_PRESETS[datePreset] ?? 30
  }, [datePreset, customFrom, customTo])

  const rangeStart = useMemo(() => addDays(REFERENCE_DATE, -reportDays), [reportDays])
  const rangeLabel =
    datePreset === 'Custom range'
      ? `${formatLongDate(customFrom)} – ${formatLongDate(customTo)}`
      : `${formatLongDate(rangeStart)} – ${formatLongDate(REFERENCE_DATE)}`

  const scopedItems = useMemo(
    () => items.filter((item) => !location || item.location === location),
    [items, location],
  )
  const scopedBatches = useMemo(
    () => batches.filter((batch) => !location || batch.location === location),
    [batches, location],
  )

  const report = useMemo(() => {
    const summary: ReportSummary[] = []
    const columns: ReportColumn[] = []
    const rows: ReportRow[] = []

    if (category === 'Demand Forecast Report') {
      const forecastTotal = scopedItems.reduce(
        (total, item) => total + forecastDemand(item, reportDays),
        0,
      )
      const historyTotal = scopedItems.reduce(
        (total, item) => total + historicalDemand(item, reportDays),
        0,
      )
      const change =
        historyTotal > 0 ? ((forecastTotal - historyTotal) / historyTotal) * 100 : 0
      summary.push(
        {
          label: 'Forecasted Demand',
          value: formatNumber(forecastTotal),
          caption: `${scopedItems.length} items · ${reportDays} day horizon`,
          accent: 'success',
        },
        {
          label: 'Historical Consumption',
          value: formatNumber(historyTotal),
          caption: 'Previous period of equal length',
        },
        {
          label: 'Demand Change',
          value: `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`,
          caption: 'Predicted vs historical',
          accent: change >= 0 ? 'warning' : 'success',
        },
        {
          label: 'Items Evaluated',
          value: scopedItems.length,
          caption: location || 'All locations',
        },
      )
      columns.push(
        { label: 'Item Name', width: '24%' },
        { label: 'SKU', width: '14%' },
        { label: 'Location', width: '18%' },
        { label: 'Historical', width: '13%', align: 'right' },
        { label: 'Forecast', width: '13%', align: 'right' },
        { label: 'Change', width: '10%', align: 'right' },
        { label: 'Trend', width: '8%', align: 'center' },
      )
      rows.push(
        ...scopedItems.map((item) => {
          const forecast = forecastDemand(item, reportDays)
          const history = historicalDemand(item, reportDays)
          const delta = history > 0 ? ((forecast - history) / history) * 100 : 0
          return {
            cells: [
              item.name,
              item.sku,
              item.location,
              formatNumber(history),
              formatNumber(forecast),
              `${delta >= 0 ? '+' : ''}${delta.toFixed(1)}%`,
              {
                badge: delta > 10 ? 'Rising' : delta < -10 ? 'Declining' : 'Stable',
              },
            ],
          }
        }),
      )
    }

    if (category === 'Stock Depletion Report') {
      const sorted = [...scopedItems].sort((a, b) => daysRemaining(a) - daysRemaining(b))
      const atRisk = sorted.filter((item) => ['Critical', 'High'].includes(stockRisk(item)))
      const earliest = sorted[0]
      summary.push(
        {
          label: 'Items at Risk',
          value: atRisk.length,
          caption: 'Critical or high depletion risk',
          accent: 'danger',
        },
        {
          label: 'Critical Items',
          value: sorted.filter((item) => stockRisk(item) === 'Critical').length,
          caption: 'Seven days of stock or less',
          accent: 'danger',
        },
        {
          label: 'Average Days Remaining',
          value: formatDays(
            sorted.reduce((total, item) => total + Math.min(daysRemaining(item), 90), 0) /
              Math.max(sorted.length, 1),
          ),
          caption: 'Capped at 90 days per item',
          accent: 'warning',
        },
        {
          label: 'Earliest Stockout',
          value: earliest ? formatLongDate(addDays(REFERENCE_DATE, Math.floor(daysRemaining(earliest)))) : '—',
          caption: earliest?.name ?? 'No items',
        },
      )
      columns.push(
        { label: 'Item Name', width: '26%' },
        { label: 'SKU', width: '14%' },
        { label: 'Location', width: '18%' },
        { label: 'Current Stock', width: '11%', align: 'right' },
        { label: 'Days Remaining', width: '11%', align: 'right' },
        { label: 'Stockout Date', width: '12%' },
        { label: 'Risk', width: '8%', align: 'center' },
      )
      rows.push(
        ...sorted.map((item) => ({
          cells: [
            item.name,
            item.sku,
            item.location,
            formatNumber(item.currentStock),
            formatDays(daysRemaining(item)),
            formatLongDate(addDays(REFERENCE_DATE, Math.floor(daysRemaining(item)))),
            { badge: stockRisk(item) },
          ],
        })),
      )
    }

    if (category === 'Replenishment Forecast Report') {
      const needing = scopedItems.filter((item) => suggestedReorderQuantity(item) > 0)
      const totalQty = needing.reduce((total, item) => total + suggestedReorderQuantity(item), 0)
      const value = needing.reduce(
        (total, item) => total + suggestedReorderQuantity(item) * item.unitCost,
        0,
      )
      summary.push(
        {
          label: 'Items Needing Reorder',
          value: needing.length,
          caption: 'Suggested quantity above zero',
          accent: 'warning',
        },
        {
          label: 'Urgent Reorders',
          value: needing.filter((item) => replenishmentStatus(item, false) === 'Urgent').length,
          caption: 'Reorder within two days',
          accent: 'danger',
        },
        {
          label: 'Total Suggested Quantity',
          value: formatNumber(totalQty),
          caption: 'Across all items',
        },
        {
          label: 'Estimated Procurement Value',
          value: formatCompactCurrency(value),
          caption: 'Suggested quantity at unit cost',
        },
      )
      columns.push(
        { label: 'Item Name', width: '24%' },
        { label: 'SKU', width: '13%' },
        { label: 'Location', width: '17%' },
        { label: 'Current Stock', width: '10%', align: 'right' },
        { label: 'Suggested Qty', width: '10%', align: 'right' },
        { label: 'Reorder Date', width: '12%' },
        { label: 'Delivery Date', width: '12%' },
        { label: 'Status', width: '8%', align: 'center' },
      )
      rows.push(
        ...needing.map((item) => ({
          cells: [
            item.name,
            item.sku,
            item.location,
            formatNumber(item.currentStock),
            formatNumber(suggestedReorderQuantity(item)),
            formatLongDate(recommendedReorderDate(item)),
            formatLongDate(expectedDeliveryDate(item)),
            { badge: replenishmentStatus(item, false) },
          ],
        })),
      )
    }

    if (category === 'Expiry Forecast Report') {
      const sorted = [...scopedBatches].sort((a, b) => expiryDaysUntil(a) - expiryDaysUntil(b))
      const atRiskUnits = sorted.reduce(
        (total, batch) => total + expiryAtRiskQuantity(batch, items),
        0,
      )
      const loss = sorted.reduce(
        (total, batch) =>
          total + expiryPotentialLoss(batch, expiryAtRiskQuantity(batch, items)),
        0,
      )
      summary.push(
        {
          label: 'Upcoming Expiries',
          value: sorted.filter((batch) => {
            const days = expiryDaysUntil(batch)
            return days >= 0 && days <= 90
          }).length,
          caption: 'Batches expiring within 90 days',
          accent: 'warning',
        },
        {
          label: 'Batches at Risk',
          value: sorted.filter((batch) => ['Critical', 'High'].includes(expiryRisk(batch))).length,
          caption: 'Critical or high expiry risk',
          accent: 'danger',
        },
        {
          label: 'Estimated Units at Risk',
          value: formatNumber(atRiskUnits),
          caption: 'Unlikely to be consumed in time',
        },
        {
          label: 'Potential Expiry Loss',
          value: formatCompactCurrency(loss),
          caption: 'At-risk units at unit cost',
          accent: 'danger',
        },
      )
      columns.push(
        { label: 'Item Name', width: '22%' },
        { label: 'Batch', width: '12%' },
        { label: 'Location', width: '16%' },
        { label: 'Quantity', width: '9%', align: 'right' },
        { label: 'Expiry Date', width: '12%' },
        { label: 'Days Left', width: '9%', align: 'right' },
        { label: 'Qty at Risk', width: '10%', align: 'right' },
        { label: 'Risk', width: '10%', align: 'center' },
      )
      rows.push(
        ...sorted.map((batch) => {
          const days = expiryDaysUntil(batch)
          return {
            cells: [
              batch.itemName,
              batch.batch,
              batch.location,
              formatNumber(batch.quantity),
              formatLongDate(batch.expiryDate),
              days < 0 ? 'Expired' : String(days),
              formatNumber(expiryAtRiskQuantity(batch, items)),
              { badge: expiryRisk(batch) },
            ],
          }
        }),
      )
    }

    if (category === 'Forecast Accuracy Report') {
      const accuracy = accuracyBacktest(scopedItems)
      summary.push(
        {
          label: 'Sample Backtest Accuracy',
          value: accuracy ? `${accuracy.accuracy}%` : '—',
          caption: 'Naive 3-month average method',
          accent: 'success',
        },
        {
          label: 'Items Evaluated',
          value: accuracy?.evaluated ?? 0,
          caption: location || 'All locations',
        },
        {
          label: 'Method',
          value: 'Naive average',
          caption: 'Last month actual vs prior 3 months',
        },
        {
          label: 'Reference Date',
          value: formatLongDate(REFERENCE_DATE),
          caption: 'Sample data only',
        },
      )
      columns.push(
        { label: 'Item Name', width: '26%' },
        { label: 'SKU', width: '14%' },
        { label: 'Location', width: '18%' },
        { label: 'Last Month Actual', width: '13%', align: 'right' },
        { label: 'Naive Forecast', width: '13%', align: 'right' },
        { label: 'Error', width: '8%', align: 'right' },
        { label: 'Accuracy', width: '8%', align: 'right' },
      )
      rows.push(
        ...scopedItems.map((item) => {
          const history = item.monthlyHistory
          const actual = history[history.length - 1]
          const basis = history.slice(-4, -1)
          const naive = basis.reduce((total, value) => total + value, 0) / Math.max(basis.length, 1)
          const error = actual ? Math.abs(actual - naive) / actual : 0
          return {
            cells: [
              item.name,
              item.sku,
              item.location,
              formatNumber(actual),
              formatNumber(naive),
              `${(error * 100).toFixed(1)}%`,
              `${Math.max(0, Math.round((1 - error) * 100))}%`,
            ],
          }
        }),
      )
    }

    return { summary, columns, rows }
  }, [category, scopedItems, scopedBatches, items, location, reportDays])

  const pageCount = Math.max(1, Math.ceil(report.rows.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const pageRows = report.rows.slice((safePage - 1) * pageSize, safePage * pageSize)

  const resetFilters = () => {
    setLocation('')
    setDatePreset('Last 30 days')
    setCustomFrom('2026-11-08')
    setCustomTo('2026-12-07')
    setPage(1)
  }

  const exportReport = () => {
    const header = report.columns.map((column) => column.label)
    const rows = report.rows.map((row) => row.cells.map(cellText))
    const filename = `${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${toIsoDate(REFERENCE_DATE)}.csv`
    downloadCsv(filename, [header, ...rows])
    toast({
      title: 'Report exported',
      message: `${category} exported as a CSV file.`,
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <ForecastingHeader
        tab="Forecast Reports"
        onTabChange={onOpenTab}
        actions={
          <>
            <Button variant="secondary" size="default" onClick={resetFilters}>
              Reset Filters
            </Button>
            <Button
              variant="primary"
              size="default"
              icon={<Save size={15} />}
              onClick={exportReport}
              disabled={!report.rows.length}
            >
              Export CSV
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SecondaryTabs
          tabs={REPORT_CATEGORIES}
          value={category}
          onChange={(value) => {
            setCategory(value)
            setPage(1)
          }}
          ariaLabel="Forecast report categories"
        />
        <span className="text-[10.5px] text-[#989898]">{rangeLabel}</span>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-[12px] border border-[#E2E8F0] bg-white p-3">
        <FilterSelect
          value={location}
          onChange={(value) => {
            setLocation(value)
            setPage(1)
          }}
          options={FORECAST_LOCATIONS.map((value) => ({ value, label: value }))}
          placeholder="All locations"
          ariaLabel="Filter report by location"
          className="w-[190px]"
        />
        <FilterSelect
          value={datePreset}
          onChange={(value) => {
            setDatePreset(value || 'Last 30 days')
            setPage(1)
          }}
          options={[
            ...Object.keys(DATE_PRESETS).map((value) => ({ value, label: value })),
            { value: 'Custom range', label: 'Custom range' },
          ]}
          placeholder="Date range"
          ariaLabel="Filter report by date range"
          className="w-[165px]"
        />
        {datePreset === 'Custom range' ? (
          <>
            <Input
              compact
              type="date"
              value={customFrom}
              onChange={(event) => {
                setCustomFrom(event.target.value)
                setPage(1)
              }}
              aria-label="Report from date"
              className="w-[150px]"
            />
            <Input
              compact
              type="date"
              value={customTo}
              onChange={(event) => {
                setCustomTo(event.target.value)
                setPage(1)
              }}
              aria-label="Report to date"
              className="w-[150px]"
            />
          </>
        ) : null}
        <div className="ml-auto text-[10.5px] leading-[1.4] text-[#989898]">
          {report.rows.length} records
          <br />
          Report period: {reportDays} days
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {report.summary.map((card) => (
          <SummaryCard
            key={card.label}
            label={card.label}
            value={card.value}
            caption={card.caption}
            accent={card.accent}
          />
        ))}
      </div>

      <SectionCard
        title={category}
        description={`${location || 'All locations'} · ${rangeLabel}. Forecasts are sample projections.`}
      >
        <div className="overflow-x-auto">
          <TableShell className="rounded-none border-0">
            <Table>
              <colgroup>
                {report.columns.map((column) => (
                  <col key={column.label} style={{ width: column.width }} />
                ))}
              </colgroup>
              <thead>
                <tr>
                  {report.columns.map((column) => (
                    <Th key={column.label} align={column.align}>
                      {column.label}
                    </Th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.length ? (
                  pageRows.map((row, index) => (
                    <Tr key={`${category}-${index}`}>
                      {row.cells.map((cell, cellIndex) => (
                        <Td key={cellIndex} align={report.columns[cellIndex]?.align}>
                          {typeof cell === 'object' ? (
                            cell.badge === 'Rising' ||
                            cell.badge === 'Declining' ||
                            cell.badge === 'Stable' ? (
                              <Badge
                                tone={
                                  cell.badge === 'Rising'
                                    ? 'warning'
                                    : cell.badge === 'Declining'
                                      ? 'info'
                                      : 'success'
                                }
                              >
                                {cell.badge}
                              </Badge>
                            ) : (
                              <StatusBadge status={cell.badge} />
                            )
                          ) : (
                            cell
                          )}
                        </Td>
                      ))}
                    </Tr>
                  ))
                ) : (
                  <TableEmpty
                    colSpan={report.columns.length}
                    title="No records for this report"
                    description="Try a different location or date range."
                  />
                )}
              </tbody>
            </Table>
            <Pagination
              page={safePage}
              pageSize={pageSize}
              total={report.rows.length}
              onPageChange={setPage}
              itemLabel="records"
            />
          </TableShell>
        </div>
      </SectionCard>

      <div className="flex items-start gap-2.5 rounded-[12px] border border-[#BFDBFE] bg-[#EFF6FF] p-3 text-[#1D4ED8]">
        <Info size={15} className="mt-0.5 shrink-0" />
        <p className="text-[11px] leading-[1.5]">
          Forecast accuracy shown here is a sample naive backtest: the last month&apos;s actual
          consumption is compared with the average of the previous three months. No live
          forecasting engine or machine-learning model is connected. Exported reports reflect the
          sample data on this screen.
        </p>
      </div>
    </div>
  )
}
