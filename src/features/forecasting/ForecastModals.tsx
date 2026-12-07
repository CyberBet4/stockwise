import React from 'react'
import { CalendarDays, Clock3, Package, ShieldAlert, TrendingUp } from '../../components/ui/icons'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { DetailGrid } from '../integrations/shared'
import { NoticeBanner } from '../master-data/shared'
import type { ExpiryBatch, ForecastItem } from '../../types'
import {
  daysRemaining,
  expiryAtRiskQuantity,
  expiryDaysUntil,
  expiryPotentialLoss,
  expiryRisk,
  formatCurrency,
  formatDays,
  formatLongDate,
  formatNumber,
  forecastDemand,
  predictedStockoutDate,
  recommendedReorderDate,
  suggestedReorderQuantity,
  stockRisk,
  expectedDeliveryDate,
} from './forecastingUtils'
import { FORECAST_REFERENCE_DATE } from '../../data/forecasting'

function SummaryBanner({
  icon,
  title,
  subtitle,
  badge,
}: {
  icon: React.ReactNode
  title: string
  subtitle: string
  badge?: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3.5 rounded-[12px] border border-[#E5E7EB] bg-[#FBFBFB] p-3.5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#E8F0EB] text-[#166534]">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[15px] font-semibold leading-[1.3] text-[#1E1E1E]">
          {title}
        </h3>
        <p className="mt-0.5 truncate text-[11.5px] font-medium text-[#686868]">{subtitle}</p>
        {badge ? <div className="mt-2 flex flex-wrap items-center gap-1.5">{badge}</div> : null}
      </div>
    </div>
  )
}

export function ForecastItemDetailsModal({
  open,
  item,
  onClose,
}: {
  open: boolean
  item: ForecastItem
  onClose: () => void
}) {
  const risk = stockRisk(item)
  const reorderQty = suggestedReorderQuantity(item)
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Item Forecast Details"
      subtitle={`${item.name} · ${item.sku}`}
      width="lg"
      footer={
        <Button variant="secondary" size="compact" fullWidth onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <SummaryBanner
          icon={<Package size={20} />}
          title={item.name}
          subtitle={`${item.category} · ${item.location}`}
          badge={<StatusBadge status={risk} />}
        />
        <DetailGrid
          items={[
            { label: 'Current stock', value: `${formatNumber(item.currentStock)} ${item.unit}` },
            {
              label: 'Average daily consumption',
              value: `${formatNumber(item.avgDailyConsumption, item.avgDailyConsumption < 10 ? 1 : 0)} ${item.unit}`,
            },
            { label: 'Estimated days remaining', value: formatDays(daysRemaining(item)) },
            { label: 'Predicted stockout', value: formatLongDate(predictedStockoutDate(item)) },
            { label: 'Safety stock', value: `${formatNumber(item.safetyStock)} ${item.unit}` },
            { label: 'Lead time', value: `${item.leadTimeDays} days` },
            { label: 'Suggested reorder quantity', value: `${formatNumber(reorderQty)} ${item.unit}` },
            { label: 'Recommended reorder date', value: formatLongDate(recommendedReorderDate(item)) },
            { label: 'Expected delivery', value: formatLongDate(expectedDeliveryDate(item)) },
            { label: 'Forecast demand (30 days)', value: `${formatNumber(forecastDemand(item, 30))} ${item.unit}` },
            { label: 'Unit cost', value: formatCurrency(item.unitCost) },
            { label: 'Last updated', value: formatLongDate(item.updatedAt.slice(0, 10)) },
          ]}
        />
        <NoticeBanner tone="info" title="How this forecast is calculated">
          Estimated days remaining uses current stock divided by the average daily consumption.
          Predicted demand is a sample projection based on historical consumption and a
          category-level seasonal pattern, not a live forecasting model. Reference date:{' '}
          {formatLongDate(FORECAST_REFERENCE_DATE)}.
        </NoticeBanner>
      </div>
    </Modal>
  )
}

export function ExpiryBatchDetailsModal({
  open,
  batch,
  items,
  onClose,
}: {
  open: boolean
  batch: ExpiryBatch
  items: ForecastItem[]
  onClose: () => void
}) {
  const risk = expiryRisk(batch)
  const atRisk = expiryAtRiskQuantity(batch, items)
  const days = expiryDaysUntil(batch)
  const loss = expiryPotentialLoss(batch, atRisk)
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Expiry Risk Details"
      subtitle={`${batch.itemName} · ${batch.batch}`}
      width="lg"
      footer={
        <Button variant="secondary" size="compact" fullWidth onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <SummaryBanner
          icon={<ShieldAlert size={20} />}
          title={batch.itemName}
          subtitle={`Batch ${batch.batch} · ${batch.location}`}
          badge={<StatusBadge status={risk} />}
        />
        <DetailGrid
          items={[
            { label: 'Batch number', value: batch.batch },
            { label: 'SKU', value: batch.sku },
            { label: 'Current quantity', value: formatNumber(batch.quantity) },
            { label: 'Expiry date', value: formatLongDate(batch.expiryDate) },
            {
              label: 'Days until expiry',
              value: days < 0 ? `${Math.abs(days)} days overdue` : `${days} days`,
            },
            { label: 'Estimated quantity at risk', value: formatNumber(atRisk) },
            { label: 'Potential expiry loss', value: formatCurrency(loss) },
            { label: 'Received on', value: formatLongDate(batch.receivedAt) },
          ]}
        />
        <div>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Suggested action
          </h4>
          <div className="rounded-[10px] border border-[#EEEFF2] bg-white px-3 py-2.5 text-[12px] leading-[1.55] text-[#4B4B4B]">
            {risk === 'Expired'
              ? 'Quarantine this batch and follow the disposal procedure for expired stock.'
              : atRisk > 0
                ? `Prioritise redistribution of ${formatNumber(atRisk)} units to facilities with higher consumption before ${formatLongDate(batch.expiryDate)}.`
                : 'Consumption is on track to use this batch before expiry. Continue routine monitoring.'}
          </div>
        </div>
        <NoticeBanner tone="warning" title="Assumption">
          The quantity at risk assumes average historical consumption continues until the expiry
          date. Actual consumption may vary, and this sample forecast is not a live predictive
          result.
        </NoticeBanner>
      </div>
    </Modal>
  )
}

export const forecastDetailIcons = {
  trend: <TrendingUp size={13} />,
  clock: <Clock3 size={13} />,
  calendar: <CalendarDays size={13} />,
}
