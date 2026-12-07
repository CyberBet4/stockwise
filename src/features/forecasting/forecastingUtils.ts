import { FORECAST_PERIOD_DAYS, FORECAST_REFERENCE_DATE, seasonFactor } from '../../data/forecasting'
import type {
  ExpiryBatch,
  ExpiryRisk,
  ForecastGranularity,
  ForecastItem,
  ForecastRisk,
  ReplenishmentStatus,
} from '../../types'

export const REFERENCE_DATE = new Date(`${FORECAST_REFERENCE_DATE}T00:00:00`)
const DAY_MS = 24 * 60 * 60 * 1000

export function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * DAY_MS)
}

export function diffDays(from: Date, to: Date) {
  return Math.round((to.getTime() - from.getTime()) / DAY_MS)
}

export function toIsoDate(date: Date) {
  return date.toISOString().slice(0, 10)
}

export function formatShortDate(value: string | Date) {
  const date = typeof value === 'string' ? new Date(`${value}T00:00:00`) : value
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
}

export function formatLongDate(value: string | Date) {
  const date = typeof value === 'string' ? new Date(`${value}T00:00:00`) : value
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatNumber(value: number, digits = 0) {
  return value.toLocaleString('en-NG', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

export function formatCurrency(value: number) {
  return `₦${Math.round(value).toLocaleString('en-NG')}`
}

export function formatCompactCurrency(value: number) {
  if (value >= 1_000_000) return `₦${(value / 1_000_000).toFixed(1)}m`
  if (value >= 1_000) return `₦${(value / 1_000).toFixed(0)}k`
  return `₦${Math.round(value)}`
}

export function formatDays(value: number) {
  if (!Number.isFinite(value)) return '—'
  if (value <= 0) return '0'
  return value >= 10 ? String(Math.floor(value)) : value.toFixed(1)
}

export function periodDays(period: string) {
  return FORECAST_PERIOD_DAYS[period] ?? 30
}

export function daysRemaining(item: ForecastItem) {
  if (item.avgDailyConsumption <= 0) return Number.POSITIVE_INFINITY
  return Math.max(0, item.currentStock / item.avgDailyConsumption)
}

export function predictedStockoutDate(item: ForecastItem) {
  const days = daysRemaining(item)
  return addDays(REFERENCE_DATE, Math.floor(days))
}

export function stockRisk(item: ForecastItem): ForecastRisk {
  const days = daysRemaining(item)
  if (days <= 7) return 'Critical'
  if (days <= 15) return 'High'
  if (days <= 30) return 'Medium'
  return 'Low'
}

export const RISK_ORDER: Record<ForecastRisk, number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Low: 3,
}

export function forecastDemand(item: ForecastItem, days: number) {
  let total = 0
  for (let index = 0; index < days; index += 1) {
    total += item.avgDailyConsumption * seasonFactor(item.category, addDays(REFERENCE_DATE, index))
  }
  return Math.round(total)
}

export function historicalDemand(item: ForecastItem, days: number) {
  const lastMonth = item.monthlyHistory[item.monthlyHistory.length - 1] ?? 0
  return Math.round((lastMonth / 30) * days)
}

export function suggestedReorderQuantity(item: ForecastItem) {
  const seasonal = seasonFactor(item.category, REFERENCE_DATE)
  const demandDuringLeadTime = item.avgDailyConsumption * item.leadTimeDays * seasonal
  const needed = demandDuringLeadTime + item.safetyStock - item.currentStock
  if (needed <= 0) return 0
  return Math.ceil(needed / 10) * 10
}

export function recommendedReorderDate(item: ForecastItem) {
  const stockout = predictedStockoutDate(item)
  const target = addDays(stockout, -item.leadTimeDays)
  return target.getTime() < REFERENCE_DATE.getTime() ? REFERENCE_DATE : target
}

export function expectedDeliveryDate(item: ForecastItem) {
  return addDays(recommendedReorderDate(item), item.leadTimeDays)
}

export function replenishmentStatus(
  item: ForecastItem,
  planned: boolean,
): ReplenishmentStatus {
  if (suggestedReorderQuantity(item) <= 0) return 'Sufficient'
  if (planned) return 'Planned'
  const daysUntilReorder = diffDays(REFERENCE_DATE, recommendedReorderDate(item))
  if (daysUntilReorder <= 2) return 'Urgent'
  if (daysUntilReorder <= 7) return 'Due Soon'
  return 'Planned'
}

export function accuracyBacktest(items: ForecastItem[]) {
  let errorTotal = 0
  let evaluated = 0
  for (const item of items) {
    const history = item.monthlyHistory
    if (history.length < 5) continue
    const actual = history[history.length - 1]
    const basis = history.slice(-4, -1)
    const naive = basis.reduce((total, value) => total + value, 0) / basis.length
    if (!actual) continue
    errorTotal += Math.abs(actual - naive) / actual
    evaluated += 1
  }
  if (!evaluated) return null
  return {
    accuracy: Math.max(0, Math.round((1 - errorTotal / evaluated) * 100)),
    evaluated,
  }
}

function weekdayFactor(date: Date) {
  const factors = [0.9, 1.06, 1.05, 1.03, 1.0, 0.99, 0.92]
  return factors[date.getDay()] ?? 1
}

function hashNoise(key: string, index: number) {
  let hash = 2166136261
  const value = `${key}-${index}`
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return 0.86 + (((hash >>> 0) % 1000) / 1000) * 0.28
}

function sumDailyHistory(items: ForecastItem[], date: Date, dayIndex: number) {
  return items.reduce((total, item) => {
    const daily = (item.monthlyHistory[item.monthlyHistory.length - 1] ?? 0) / 30
    return total + daily * weekdayFactor(date) * hashNoise(item.id, dayIndex)
  }, 0)
}

function sumDailyForecast(items: ForecastItem[], date: Date) {
  return items.reduce(
    (total, item) =>
      total + item.avgDailyConsumption * seasonFactor(item.category, date) * weekdayFactor(date),
    0,
  )
}

export interface DemandChartData {
  labels: string[]
  historical: Array<number | null>
  forecast: Array<number | null>
  splitIndex: number
  windowLabel: string
  granularityLabel: string
}

export function buildDemandChart(
  items: ForecastItem[],
  granularity: ForecastGranularity,
  period: string,
): DemandChartData {
  const days = periodDays(period)
  if (granularity === 'Monthly') {
    const historyMonths = 6
    const forecastMonths = Math.max(2, Math.min(6, Math.ceil(days / 30)))
    const labels: string[] = []
    const historical: Array<number | null> = []
    for (let i = historyMonths - 1; i >= 0; i -= 1) {
      const monthDate = new Date(REFERENCE_DATE.getFullYear(), REFERENCE_DATE.getMonth() - i, 1)
      labels.push(monthDate.toLocaleDateString('en-GB', { month: 'short' }))
      historical.push(
        items.reduce((total, item) => {
          const index = item.monthlyHistory.length - historyMonths + (historyMonths - 1 - i)
          return total + (item.monthlyHistory[index] ?? 0)
        }, 0),
      )
    }
    const forecast: Array<number | null> = [...historical.map(() => null)]
    forecast[forecast.length - 1] = historical[historical.length - 1]
    for (let i = 1; i <= forecastMonths; i += 1) {
      const monthDate = new Date(REFERENCE_DATE.getFullYear(), REFERENCE_DATE.getMonth() + i, 1)
      labels.push(monthDate.toLocaleDateString('en-GB', { month: 'short' }))
      forecast.push(
        items.reduce(
          (total, item) =>
            total + item.avgDailyConsumption * 30 * seasonFactor(item.category, monthDate),
          0,
        ),
      )
    }
    return {
      labels,
      historical: [...historical, ...Array(forecastMonths).fill(null)],
      forecast,
      splitIndex: historyMonths,
      windowLabel: `${forecastMonths} month forecast`,
      granularityLabel: 'Monthly',
    }
  }

  const bucketDays = granularity === 'Daily' ? 1 : 7
  const maxBuckets = granularity === 'Daily' ? 14 : 8
  const bucketCount = Math.max(1, Math.min(maxBuckets, Math.ceil(days / bucketDays)))
  const historyStart = addDays(REFERENCE_DATE, -bucketCount * bucketDays)
  const labels: string[] = []
  const historical: Array<number | null> = []
  for (let bucket = 0; bucket < bucketCount; bucket += 1) {
    const bucketStart = addDays(historyStart, bucket * bucketDays)
    labels.push(formatShortDate(bucketStart))
    let total = 0
    for (let day = 0; day < bucketDays; day += 1) {
      const current = addDays(bucketStart, day)
      total += sumDailyHistory(items, current, bucket * bucketDays + day)
    }
    historical.push(Math.round(total))
  }
  const forecast: Array<number | null> = [...historical.map(() => null)]
  forecast[forecast.length - 1] = historical[historical.length - 1]
  for (let bucket = 0; bucket < bucketCount; bucket += 1) {
    const bucketStart = addDays(REFERENCE_DATE, bucket * bucketDays)
    labels.push(formatShortDate(bucketStart))
    let total = 0
    for (let day = 0; day < bucketDays; day += 1) {
      total += sumDailyForecast(items, addDays(bucketStart, day))
    }
    forecast.push(Math.round(total))
  }
  return {
    labels,
    historical: [...historical, ...Array(bucketCount).fill(null)],
    forecast,
    splitIndex: bucketCount,
    windowLabel: `${bucketCount * bucketDays} day comparison`,
    granularityLabel: granularity,
  }
}

export function expiryDaysUntil(batch: ExpiryBatch) {
  return diffDays(REFERENCE_DATE, new Date(`${batch.expiryDate}T00:00:00`))
}

export function expiryRisk(batch: ExpiryBatch): ExpiryRisk {
  const days = expiryDaysUntil(batch)
  if (days < 0) return 'Expired'
  if (days <= 30) return 'Critical'
  if (days <= 60) return 'High'
  if (days <= 120) return 'Medium'
  return 'Low'
}

export function expiryAtRiskQuantity(batch: ExpiryBatch, items: ForecastItem[]) {
  const item = items.find((entry) => entry.sku === batch.sku)
  const days = Math.max(0, expiryDaysUntil(batch))
  if (!item) return batch.quantity
  const expectedUse = item.avgDailyConsumption * days
  return Math.max(0, Math.round(batch.quantity - expectedUse))
}

export function expiryPotentialLoss(batch: ExpiryBatch, atRisk: number) {
  return atRisk * batch.unitCost
}

export function monthlyExpiryRisk(batches: ExpiryBatch[], items: ForecastItem[]) {
  const buckets = new Map<string, number>()
  for (const batch of batches) {
    const date = new Date(`${batch.expiryDate}T00:00:00`)
    const key = date.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' })
    buckets.set(key, (buckets.get(key) ?? 0) + expiryAtRiskQuantity(batch, items))
  }
  return [...buckets.entries()].map(([label, value]) => ({ label, value }))
}

export function downloadCsv(filename: string, rows: Array<Array<string | number>>) {
  const content = rows
    .map((row) =>
      row
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(','),
    )
    .join('\r\n')
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
