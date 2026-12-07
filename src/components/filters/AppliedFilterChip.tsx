import { X } from '../ui/icons'

interface AppliedFilterChipProps {
  category: string
  categoryLabel: string
  valueLabel: string
  onRemove: () => void
}

export function AppliedFilterChip({
  category,
  categoryLabel,
  valueLabel,
  onRemove,
}: AppliedFilterChipProps) {
  return (
    <span className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[#E2E4E9] bg-[#F7F7F7] pl-2.5 pr-1.5 text-[11.5px] font-medium text-[#4B4B4B] transition-colors hover:border-[#D0D2D6] hover:bg-[#F1F1F4]">
      <span className="text-[#989898]">{categoryLabel}:</span>
      <span className="max-w-[150px] truncate text-[#4B4B4B]">{valueLabel}</span>
      <button
        type="button"
        aria-label={`Remove ${category} filter ${valueLabel}`}
        onClick={onRemove}
        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] text-[#989898] transition-colors hover:bg-[#E5E7EB] hover:text-[#B91C1C]"
      >
        <X size={12} />
      </button>
    </span>
  )
}
