import { useEffect, useMemo, useRef, useState } from 'react'
import { Building2, Check, Search } from '../ui/icons'
import { Badge } from '../ui/Badge'
import { cn } from '../../lib/utils'
import type { FilterCategoryConfig, FilterOption } from './types'

interface FilterOptionsMenuProps {
  category: FilterCategoryConfig
  selectedValues: string[]
  onToggle: (value: string) => void
}

export function FilterOptionsMenu({
  category,
  selectedValues,
  onToggle,
}: FilterOptionsMenuProps) {
  const [search, setSearch] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (category.searchable) inputRef.current?.focus()
  }, [category.searchable, category.value])

  const filtered = useMemo(() => {
    if (!category.searchable) return category.options
    const query = search.trim().toLowerCase()
    if (!query) return category.options
    return category.options.filter((option) => {
      return (
        option.label.toLowerCase().includes(query) ||
        (option.description ?? '').toLowerCase().includes(query)
      )
    })
  }, [category.options, category.searchable, search])

  return (
    <div
      role="menu"
      aria-label={`${category.label} filter options`}
      className={cn(
        'overflow-hidden rounded-[12px] border border-[#D3DCE8] bg-white shadow-menu',
        category.searchable ? 'p-px' : 'px-px pb-px pt-[5px]',
      )}
    >
      {category.searchable ? (
        <>
          <div className="border-b border-[#EFEFF3] bg-[#FBFBFB] px-4 py-2">
            <p className="text-[10px] font-medium leading-[1.2] text-[#989898]">
              {category.label} Filter
            </p>
          </div>
          <div className="border-b border-[#D0D2D6] px-2 py-2">
            <div className="relative">
              <Search
                size={14}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#989898]"
              />
              <input
                ref={inputRef}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={category.searchPlaceholder ?? 'Search'}
                aria-label={`Search ${category.label.toLowerCase()} filter options`}
                className="h-8 w-full rounded-[8px] border border-transparent bg-[#F7F7F7] pl-8 pr-2 text-[12px] font-medium text-[#1E1E1E] placeholder:text-[#B9B9B9] focus:border-[#097031] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </>
      ) : null}

      <div className="sw-scroll max-h-[260px] overflow-y-auto">
        {filtered.length ? (
          filtered.map((option) => (
            <OptionRow
              key={option.value}
              option={option}
              display={category.display ?? 'text'}
              selected={selectedValues.includes(option.value)}
              onToggle={() => onToggle(option.value)}
            />
          ))
        ) : (
          <p className="px-4 py-6 text-center text-[11px] text-[#989898]">
            {category.emptyMessage ?? 'No options found.'}
          </p>
        )}
      </div>
    </div>
  )
}

function OptionRow({
  option,
  display,
  selected,
  onToggle,
}: {
  option: FilterOption
  display: NonNullable<FilterCategoryConfig['display']>
  selected: boolean
  onToggle: () => void
}) {
  const isUser = display === 'user'
  return (
    <button
      type="button"
      role="menuitemcheckbox"
      aria-checked={selected}
      onClick={onToggle}
      className={cn(
        'flex w-full items-center gap-2 border-b border-[#E5E5EB] px-4 text-left text-[12px] font-medium text-[#475569] transition-colors last:border-b-0',
        isUser ? 'min-h-[52px] py-2' : 'h-[39px]',
        selected ? 'bg-[#F0F5F2] hover:bg-[#F0F5F2]' : 'hover:bg-[#F7F7F7]',
      )}
    >
      {display === 'facility' ? (
        <Building2 size={15} className="shrink-0 text-[#686868]" />
      ) : null}
      {display === 'user' ? (
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E8F0EB] text-[10px] font-semibold text-[#145C2F]">
          {option.initials ?? '?'}
        </span>
      ) : null}

      <span className="min-w-0 flex-1">
        {display === 'status' ? (
          <Badge tone={option.tone ?? 'neutral'}>{option.label}</Badge>
        ) : (
          <>
            <span className="block truncate">{option.label}</span>
            {option.description ? (
              <span className="mt-0.5 block truncate text-[10.5px] font-medium text-[#989898]">
                {option.description}
              </span>
            ) : null}
          </>
        )}
      </span>

      {selected ? <Check size={14} className="shrink-0 text-[#166534]" /> : null}
    </button>
  )
}
