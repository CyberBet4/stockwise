import React, { useState } from 'react'
import { CalendarDays, Check, MapPin, ShieldAlert, Tag } from '../../components/ui/icons'
import { Button } from '../../components/ui/Button'
import { FilterSelector } from '../../components/filters/FilterSelector'
import { AppliedFilterChip } from '../../components/filters/AppliedFilterChip'
import type {
  FilterCategoryConfig,
  FilterOption,
  FilterSelectionMap,
  FilterTone,
} from '../../components/filters/types'
import { FORECAST_CATEGORIES, FORECAST_LOCATIONS } from '../../data/forecasting'
import { cn } from '../../lib/utils'

export const RISK_TONES: Record<string, FilterTone> = {
  Expired: 'danger',
  Critical: 'danger',
  High: 'warning',
  Medium: 'info',
  Low: 'success',
}

export const REPLENISHMENT_TONES: Record<string, FilterTone> = {
  Urgent: 'danger',
  'Due Soon': 'warning',
  Planned: 'info',
  Sufficient: 'success',
}

function presetOptions(
  values: readonly string[],
  tones?: Record<string, FilterTone>,
): FilterOption[] {
  return values.map((value) => ({ value, label: value, tone: tones?.[value] }))
}

export function forecastCategoryFilter(): FilterCategoryConfig {
  return {
    value: 'category',
    label: 'Category',
    icon: <Tag size={15} />,
    options: presetOptions(FORECAST_CATEGORIES),
    searchable: true,
    searchPlaceholder: 'Search categories',
  }
}

export function forecastLocationFilter(): FilterCategoryConfig {
  return {
    value: 'location',
    label: 'Location',
    icon: <MapPin size={15} />,
    options: presetOptions(FORECAST_LOCATIONS),
    searchable: true,
    searchPlaceholder: 'Search locations',
  }
}

export function forecastRiskFilter(values: readonly string[], key = 'risk'): FilterCategoryConfig {
  return {
    value: key,
    label: 'Risk Status',
    icon: <ShieldAlert size={15} />,
    options: presetOptions(values, RISK_TONES),
    display: 'status',
  }
}

export function forecastStatusFilter(
  values: readonly string[],
  tones: Record<string, FilterTone>,
  key = 'status',
): FilterCategoryConfig {
  return {
    value: key,
    label: 'Status',
    icon: <ShieldAlert size={15} />,
    options: presetOptions(values, tones),
    display: 'status',
  }
}

export function forecastPeriodFilter(values: readonly string[]): FilterCategoryConfig {
  return {
    value: 'period',
    label: 'Period',
    icon: <CalendarDays size={15} />,
    options: presetOptions(values),
  }
}

interface ForecastFilterBarProps {
  categories: FilterCategoryConfig[]
  values: Record<string, string | undefined>
  onChange: (key: string, value: string) => void
  onClear?: () => void
  search?: React.ReactNode
  trailing?: React.ReactNode
  ariaLabel?: string
  className?: string
  renderPanel?: (
    category: FilterCategoryConfig,
    helpers: { close: () => void },
  ) => React.ReactNode | undefined
}

export function ForecastFilterBar({
  categories,
  values,
  onChange,
  onClear,
  search,
  trailing,
  ariaLabel = 'Forecast filters',
  className,
  renderPanel,
}: ForecastFilterBarProps) {
  const selections: FilterSelectionMap = Object.fromEntries(
    categories.map((category) => {
      const value = values[category.value]
      return [category.value, value ? [value] : []]
    }),
  )

  const chips = categories.flatMap((category) => {
    const value = values[category.value]
    if (!value) return []
    const option = category.options.find((entry) => entry.value === value)
    return [
      <AppliedFilterChip
        key={`${category.value}:${value}`}
        category={category.value}
        categoryLabel={category.label}
        valueLabel={option?.label ?? value}
        onRemove={() => onChange(category.value, '')}
      />,
    ]
  })

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-2 rounded-[12px] border border-[#E2E8F0] bg-white p-3',
        className,
      )}
    >
      {search}
      <FilterSelector
        categories={categories}
        selections={selections}
        onToggle={(category, value) =>
          onChange(category, values[category] === value ? '' : value)
        }
        ariaLabel={ariaLabel}
        closeOnToggle
        renderPanel={renderPanel}
      />
      {chips.length ? <div className="flex flex-wrap items-center gap-2">{chips}</div> : null}
      {onClear && chips.length ? (
        <Button variant="ghost" size="small" onClick={onClear}>
          Clear filters
        </Button>
      ) : null}
      {trailing ? (
        <div className="ml-auto text-right text-[10.5px] leading-[1.4] text-[#989898]">
          {trailing}
        </div>
      ) : null}
    </div>
  )
}

interface ForecastDatePanelProps {
  value: string
  from: string
  to: string
  presets: string[]
  onApply: (preset: string, from?: string, to?: string) => void
  onClose: () => void
}

export function ForecastDatePanel({
  value,
  from,
  to,
  presets,
  onApply,
  onClose,
}: ForecastDatePanelProps) {
  const isCustom = value === 'Custom range'
  const [showCustom, setShowCustom] = useState(isCustom)
  const [customFrom, setCustomFrom] = useState(from)
  const [customTo, setCustomTo] = useState(to)
  const [error, setError] = useState('')

  const applyCustom = () => {
    if (!customFrom || !customTo) {
      setError('Select both a start and end date.')
      return
    }
    if (customFrom > customTo) {
      setError('The start date must be before the end date.')
      return
    }
    setError('')
    onApply('Custom range', customFrom, customTo)
    onClose()
  }

  return (
    <div className="overflow-hidden rounded-[12px] border border-[#D3DCE8] bg-white shadow-menu">
      <div className="border-b border-[#EFEFF3] bg-[#FBFBFB] px-4 py-2">
        <p className="text-[10px] font-medium leading-[1.2] text-[#989898]">Date Filter</p>
      </div>

      <div>
        {presets.map((preset) => (
          <button
            key={preset}
            type="button"
            role="menuitemcheckbox"
            aria-checked={value === preset}
            onClick={() => {
              onApply(preset)
              onClose()
            }}
            className={cn(
              'flex h-[39px] w-full items-center border-b border-[#E5E5EB] px-4 text-left text-[12px] font-medium text-[#475569] transition-colors',
              value === preset ? 'bg-[#F0F5F2] hover:bg-[#F0F5F2]' : 'hover:bg-[#F7F7F7]',
            )}
          >
            <span className="flex-1">{preset}</span>
            {value === preset ? <Check size={14} className="text-[#166534]" /> : null}
          </button>
        ))}
        <button
          type="button"
          role="menuitemcheckbox"
          aria-checked={isCustom}
          onClick={() => setShowCustom((current) => !current)}
          className={cn(
            'flex h-[39px] w-full items-center border-b border-[#E5E5EB] px-4 text-left text-[12px] font-medium text-[#475569] transition-colors last:border-b-0',
            isCustom ? 'bg-[#F0F5F2] hover:bg-[#F0F5F2]' : 'hover:bg-[#F7F7F7]',
          )}
        >
          <span className="flex-1">Custom range</span>
          {isCustom ? <Check size={14} className="text-[#166534]" /> : null}
        </button>
      </div>

      {showCustom ? (
        <div className="border-t border-[#EFEFF3] bg-[#FBFBFB] p-3">
          <div className="grid grid-cols-2 gap-2">
            <DateField
              label="From"
              value={customFrom}
              onChange={setCustomFrom}
              ariaLabel="Report from date"
            />
            <DateField
              label="To"
              value={customTo}
              onChange={setCustomTo}
              ariaLabel="Report to date"
            />
          </div>
          {error ? (
            <p className="mt-1.5 text-[10px] font-medium text-[#DC2626]">{error}</p>
          ) : null}
          <button
            type="button"
            onClick={applyCustom}
            className="mt-2 flex h-8 w-full items-center justify-center rounded-[8px] bg-[#166534] text-[11px] font-medium text-white transition-colors hover:bg-[#145C2F]"
          >
            Apply Range
          </button>
        </div>
      ) : null}
    </div>
  )
}

function DateField({
  label,
  value,
  onChange,
  ariaLabel,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  ariaLabel: string
}) {
  return (
    <label className="relative block">
      <span className="mb-1 block text-[10px] font-medium text-[#686868]">{label}</span>
      <input
        type="date"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={ariaLabel}
        className="h-9 w-full cursor-pointer rounded-[8px] border border-[#D0D2D6] bg-white pl-2.5 pr-7 text-[10.5px] font-medium text-[#4B4B4B] focus:border-[#097031] focus:outline-none focus:ring-2 focus:ring-[#086B2E]/12 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-y-0 [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:w-7 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
      />
      <CalendarDays
        size={13}
        className="pointer-events-none absolute bottom-[11px] right-2 text-[#989898]"
      />
    </label>
  )
}
