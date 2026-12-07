import React, { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Package,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
} from '../../components/ui/icons'
import { ForecastingHeader } from './ForecastingHeader'
import { SummaryCard } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { BarChart, LineChart, RiskBar } from '../../components/charts/Charts'
import {
  SEED_EXPIRY_BATCHES,
  SEED_FORECAST_ITEMS,
  SEASONAL_MONTHS,
} from '../../data/forecasting'
import type { ForecastingTab } from '../../types'
import {
  accuracyBacktest,
  buildDemandChart,
  daysRemaining,
  expiryAtRiskQuantity,
  expiryDaysUntil,
  expiryPotentialLoss,
  expiryRisk,
  formatCompactCurrency,
  formatDays,
  formatLongDate,
  formatNumber,
  predictedStockoutDate,
  recommendedReorderDate,
  suggestedReorderQuantity,
  stockRisk,
  RISK_ORDER,
} from './forecastingUtils'
import { SectionCard } from '../integrations/shared'
import { ExpiryBatchDetailsModal, ForecastItemDetailsModal } from './ForecastModals'

interface OverviewScreenProps {
  onOpenTab: (tab: ForecastingTab) => void
}

export function OverviewScreen({ onOpenTab }: OverviewScreenProps) {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null)
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null)
  const items = SEED_FORECAST_ITEMS
  const batches = SEED_EXPIRY_BATCHES

  const atRisk = useMemo(
    () =>
      [...items]
        .filter((item) => ['Critical', 'High'].includes(stockRisk(item)))
        .sort((a, b) => RISK_ORDER[stockRisk(a)] - RISK_ORDER[stockRisk(b)]),
    [items],
  )
  const stockoutItems = useMemo(
    () =>
      [...items]
        .filter((item) => daysRemaining(item) <= 30)
        .sort((a, b) => daysRemaining(a) - daysRemaining(b)),
    [items],
  )
  const criticalItems = items.filter((item) => daysRemaining(item) <= 7)
  const replenishmentItems = useMemo(
    () =>
      [...items]
        .filter((item) => suggestedReorderQuantity(item) > 0)
        .sort((a, b) => recommendedReorderDate(a).getTime() - recommendedReorderDate(b).getTime()),
    [items],
  )
  const earliestDepletion = useMemo(() => {
    if (!stockoutItems.length) return null
    return predictedStockoutDate(stockoutItems[0])
  }, [stockoutItems])
  const accuracy = useMemo(() => accuracyBacktest(items), [items])

  const expiryRiskBatches = useMemo(
    () =>
      [...batches]
        .filter((batch) => expiryDaysUntil(batch) <= 120)
        .sort((a, b) => expiryDaysUntil(a) - expiryDaysUntil(b)),
    [batches],
  )
  const potentialLoss = expiryRiskBatches.reduce(
    (total, batch) =>
      total + expiryPotentialLoss(batch, expiryAtRiskQuantity(batch, items)),
    0,
  )

  const chart = useMemo(() => buildDemandChart(items, 'Monthly', 'Next 90 days'), [items])
  const seasonalTotals = useMemo(
    () =>
      SEASONAL_MONTHS.map((month, index) => {
        const total = items.reduce((sum, item) => {
          const history = item.monthlyHistory
          const actual = history[index] ?? 0
          return sum + actual
        }, 0)
        return { month, total }
      }),
    [items],
  )

  const selectedItem = items.find((item) => item.id === selectedItemId)
  const selectedBatch = batches.find((batch) => batch.id === selectedBatchId)

  return (
    <div className="flex flex-col gap-4">
      <ForecastingHeader
        tab="Forecasting Overview"
        onTabChange={onOpenTab}
        actions={
          <>
            <Button
              variant="secondary"
              size="default"
              icon={<ShieldAlert size={15} />}
              onClick={() => onOpenTab('Stock Depletion Forecast')}
            >
              Depletion Risks
            </Button>
            <Button
              variant="primary"
              size="default"
              icon={<TrendingUp size={15} />}
              onClick={() => onOpenTab('Demand Forecasting')}
            >
              View Demand Forecast
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <SummaryCard
          label="Total Items Forecasted"
          value={items.length}
          caption="Across 6 facilities"
        />
        <SummaryCard
          label="Items at Risk of Stockout"
          value={atRisk.length}
          accent="danger"
          caption="Within 15 days of depletion"
        />
        <SummaryCard
          label="Predicted Stock Shortages"
          value={criticalItems.length}
          accent="danger"
          caption="Within 7 days of depletion"
        />
        <SummaryCard
          label="Expected Stock Depletion"
          value={earliestDepletion ? formatLongDate(earliestDepletion).replace(' 2026', '') : '—'}
          accent="warning"
          caption="Earliest predicted stockout"
        />
        <SummaryCard
          label="Upcoming Replenishment"
          value={replenishmentItems.length}
          accent="warning"
          caption="Items needing a reorder soon"
        />
        <SummaryCard
          label="Forecast Accuracy"
          value={accuracy ? `${accuracy.accuracy}%` : '—'}
          accent="success"
          caption="Sample naive backtest"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <SectionCard
          className="xl:col-span-2"
          title="Demand Forecast Trend"
          description="Historical consumption compared with predicted demand. Sample projection."
          actions={
            <Button
              variant="ghost"
              size="small"
              iconRight={<ArrowRight size={13} />}
              onClick={() => onOpenTab('Demand Forecasting')}
            >
              Open forecast
            </Button>
          }
          bodyClassName="px-4 pb-4 pt-3"
        >
          <LineChart
            labels={chart.labels}
            height={228}
            valueFormatter={(value) => formatNumber(value)}
            series={[
              {
                label: 'Historical consumption',
                values: chart.historical,
                tone: 'brand',
                area: true,
              },
              {
                label: 'Predicted demand (sample)',
                values: chart.forecast,
                tone: 'brand',
                dashed: true,
              },
            ]}
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#989898]">
            <span>Units consumed · last 6 months vs next 3 months</span>
            <span>Forecast period: next 90 days</span>
          </div>
        </SectionCard>

        <SectionCard
          title="Stock Depletion Summary"
          description="Items closest to running out."
          actions={
            <Button
              variant="ghost"
              size="small"
              iconRight={<ArrowRight size={13} />}
              onClick={() => onOpenTab('Stock Depletion Forecast')}
            >
              View all
            </Button>
          }
        >
          <div className="divide-y divide-[#EFEFF3]">
            {stockoutItems.slice(0, 5).map((item) => {
              const days = daysRemaining(item)
              const risk = stockRisk(item)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedItemId(item.id)}
                  className="w-full px-4 py-2.5 text-left transition-colors hover:bg-[#FBFCFB]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-[#1E1E1E]">
                      {item.name}
                    </span>
                    <StatusBadge status={risk} />
                  </div>
                  <div className="mt-1.5 flex items-center gap-3">
                    <div className="flex-1">
                      <RiskBar
                        value={Math.min(100, (days / 30) * 100)}
                        tone={risk === 'Critical' ? 'danger' : risk === 'High' ? 'warning' : 'info'}
                      />
                    </div>
                    <span className="w-[74px] shrink-0 text-right text-[10.5px] text-[#989898]">
                      {formatDays(days)} days left
                    </span>
                  </div>
                  <p className="mt-1 text-[10.5px] text-[#989898]">
                    {formatNumber(item.currentStock)} {item.unit} · stockout{' '}
                    {formatLongDate(predictedStockoutDate(item))}
                  </p>
                </button>
              )
            })}
          </div>
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <SectionCard
          title="Upcoming Replenishment"
          description="Suggested reorder quantities and dates."
          actions={
            <Button
              variant="ghost"
              size="small"
              iconRight={<ArrowRight size={13} />}
              onClick={() => onOpenTab('Replenishment Forecast')}
            >
              View all
            </Button>
          }
        >
          <div className="divide-y divide-[#EFEFF3]">
            {replenishmentItems.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedItemId(item.id)}
                className="flex w-full items-start gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#FBFCFB]"
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#E8F0EB] text-[#166534]">
                  <RefreshCw size={13} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] font-semibold text-[#1E1E1E]">
                    {item.name}
                  </span>
                  <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                    Reorder {formatNumber(suggestedReorderQuantity(item))} {item.unit} ·{' '}
                    {formatLongDate(recommendedReorderDate(item))}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Items at Risk of Stockout"
          description="High and critical depletion risk."
          actions={
            <Button
              variant="ghost"
              size="small"
              iconRight={<ArrowRight size={13} />}
              onClick={() => onOpenTab('Stock Depletion Forecast')}
            >
              View all
            </Button>
          }
        >
          <div className="divide-y divide-[#EFEFF3]">
            {atRisk.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedItemId(item.id)}
                className="flex w-full items-start gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#FBFCFB]"
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#FEE2E2] text-[#B91C1C]">
                  <AlertTriangle size={13} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] font-semibold text-[#1E1E1E]">
                    {item.name}
                  </span>
                  <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                    {formatNumber(item.currentStock)} {item.unit} · {formatDays(daysRemaining(item))} days
                  </span>
                </span>
                <StatusBadge status={stockRisk(item)} />
              </button>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Upcoming Expiry Risks"
          description={`${formatCompactCurrency(potentialLoss)} potential expiry loss.`}
          actions={
            <Button
              variant="ghost"
              size="small"
              iconRight={<ArrowRight size={13} />}
              onClick={() => onOpenTab('Expiry Forecast')}
            >
              View all
            </Button>
          }
        >
          <div className="divide-y divide-[#EFEFF3]">
            {expiryRiskBatches.slice(0, 4).map((batch) => {
              const atRiskQty = expiryAtRiskQuantity(batch, items)
              return (
                <button
                  key={batch.id}
                  type="button"
                  onClick={() => setSelectedBatchId(batch.id)}
                  className="flex w-full items-start gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#FBFCFB]"
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#FEF3C7] text-[#A16207]">
                    <CalendarDays size={13} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-semibold text-[#1E1E1E]">
                      {batch.itemName}
                    </span>
                    <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                      {batch.batch} · {formatNumber(atRiskQty)} at risk ·{' '}
                      {formatLongDate(batch.expiryDate)}
                    </span>
                  </span>
                  <StatusBadge status={expiryRisk(batch)} />
                </button>
              )
            })}
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Seasonal Demand Pattern"
        description="Combined historical consumption by month across the filtered catalogue."
        actions={
          <span className="inline-flex items-center gap-1.5 text-[10.5px] text-[#989898]">
            <Clock3 size={12} />
            Sample data
          </span>
        }
        bodyClassName="px-4 pb-4 pt-3"
      >
        <BarChart
          labels={seasonalTotals.map((entry) => entry.month)}
          values={seasonalTotals.map((entry) => entry.total)}
          tone="teal"
          height={176}
          valueFormatter={(value) => formatNumber(value)}
        />
        <p className="mt-1 text-[10.5px] text-[#989898]">
          Monthly totals from the last 6 months of recorded consumption. Seasonal indices are
          applied only to predicted demand, not to historical values.
        </p>
      </SectionCard>

      <div className="flex flex-wrap items-center gap-4 rounded-[12px] border border-[#EEEFF2] bg-white px-4 py-3 text-[11px] text-[#686868]">
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 size={13} className="text-[#166534]" />
          {items.length} items in the sample forecast catalogue
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Package size={13} className="text-[#989898]" />
          {replenishmentItems.length} items have a suggested reorder
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays size={13} className="text-[#989898]" />
          {expiryRiskBatches.length} batches expire within 120 days
        </span>
      </div>

      {selectedItem ? (
        <ForecastItemDetailsModal
          open={Boolean(selectedItemId)}
          item={selectedItem}
          onClose={() => setSelectedItemId(null)}
        />
      ) : null}

      {selectedBatch ? (
        <ExpiryBatchDetailsModal
          open={Boolean(selectedBatchId)}
          batch={selectedBatch}
          items={items}
          onClose={() => setSelectedBatchId(null)}
        />
      ) : null}
    </div>
  )
}
