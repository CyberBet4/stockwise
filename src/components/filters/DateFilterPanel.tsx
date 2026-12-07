import { useState } from 'react'
import { CalendarDays, Check } from '../ui/icons'
import { cn } from '../../lib/utils'

const DATE_PRESETS = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
]

interface DateFilterPanelProps {
  value: string
  from: string
  to: string
  onApply: (preset: string, from?: string, to?: string) => void
  onClose: () => void
}

export function DateFilterPanel({ value, from, to, onApply, onClose }: DateFilterPanelProps) {
  const [showCustom, setShowCustom] = useState(value === 'custom' || Boolean(from))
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
    onApply('custom', customFrom, customTo)
    onClose()
  }

  return (
    <div className="overflow-hidden rounded-[12px] border border-[#D3DCE8] bg-white shadow-menu">
      <div className="border-b border-[#EFEFF3] bg-[#FBFBFB] px-4 py-2">
        <p className="text-[10px] font-medium leading-[1.2] text-[#989898]">Date Filter</p>
      </div>

      <div>
        {DATE_PRESETS.map((preset) => (
          <button
            key={preset.value}
            type="button"
            role="menuitemcheckbox"
            aria-checked={value === preset.value}
            onClick={() => {
              onApply(preset.value)
              onClose()
            }}
            className={cn(
              'flex h-[39px] w-full items-center border-b border-[#E5E5EB] px-4 text-left text-[12px] font-medium text-[#475569] transition-colors',
              value === preset.value
                ? 'bg-[#F0F5F2] hover:bg-[#F0F5F2]'
                : 'hover:bg-[#F7F7F7]',
            )}
          >
            <span className="flex-1">{preset.label}</span>
            {value === preset.value ? (
              <Check size={14} className="text-[#166534]" />
            ) : null}
          </button>
        ))}
        <button
          type="button"
          role="menuitemcheckbox"
          aria-checked={value === 'custom'}
          onClick={() => setShowCustom((current) => !current)}
          className={cn(
            'flex h-[39px] w-full items-center border-b border-[#E5E5EB] px-4 text-left text-[12px] font-medium text-[#475569] transition-colors last:border-b-0',
            value === 'custom' ? 'bg-[#F0F5F2] hover:bg-[#F0F5F2]' : 'hover:bg-[#F7F7F7]',
          )}
        >
          <span className="flex-1">Custom Date Range</span>
          {value === 'custom' ? <Check size={14} className="text-[#166534]" /> : null}
        </button>
      </div>

      {showCustom ? (
        <div className="border-t border-[#EFEFF3] bg-[#FBFBFB] p-3">
          <div className="grid grid-cols-2 gap-2">
            <DateInput
              label="From"
              value={customFrom}
              onChange={setCustomFrom}
              ariaLabel="Custom range start date"
            />
            <DateInput
              label="To"
              value={customTo}
              onChange={setCustomTo}
              ariaLabel="Custom range end date"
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

function DateInput({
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
