import { cn } from '../../lib/utils'

interface TabsProps<T extends string> {
  tabs: readonly T[]
  value: T
  onChange: (value: T) => void
  className?: string
  ariaLabel?: string
  wrap?: boolean
}

export function SecondaryTabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
  ariaLabel = 'Sections',
  wrap = false,
}: TabsProps<T>) {
  return (
    <div
      className={cn(
        'inline-flex w-fit max-w-full items-center gap-1 rounded-[12px] border border-[#E5E7EB] bg-white p-1',
        wrap ? 'flex-wrap' : 'overflow-x-auto',
        className,
      )}
      role="tablist"
      aria-label={ariaLabel}
    >
      {tabs.map((tab) => {
        const active = tab === value
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab)}
            className={cn(
              'h-[34px] shrink-0 whitespace-nowrap rounded-[12px] px-4 text-[13px] font-medium transition-colors',
              active
                ? 'bg-[#1E1E1E] text-white shadow-[0_1px_1px_rgba(0,0,0,0.23),inset_0_4px_4px_rgba(255,255,255,0.07)]'
                : 'text-[#686868] hover:bg-[#F5F5F5] hover:text-[#1E1E1E]',
            )}
          >
            {tab}
          </button>
        )
      })}
    </div>
  )
}
