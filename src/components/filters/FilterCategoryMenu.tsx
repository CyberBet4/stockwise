import { ChevronRight } from '../ui/icons'
import { cn } from '../../lib/utils'
import type { FilterCategoryConfig } from './types'

interface FilterCategoryMenuProps {
  categories: FilterCategoryConfig[]
  active: string | null
  onSelect: (category: string) => void
}

export function FilterCategoryMenu({
  categories,
  active,
  onSelect,
}: FilterCategoryMenuProps) {
  return (
    <div
      role="menu"
      aria-label="Filter categories"
      className="w-[200px] overflow-hidden rounded-[12px] border border-[#D3DCE8] bg-white px-px pb-px pt-[5px] shadow-menu"
    >
      {categories.map((category) => (
        <button
          key={category.value}
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          aria-expanded={active === category.value}
          onClick={() => onSelect(category.value)}
          className={cn(
            'flex h-[39px] w-full items-center gap-1.5 border-b border-[#E5E5EB] px-4 text-left text-[12px] font-medium text-[#475569] transition-colors last:border-b-0 hover:bg-[#F7F7F7]',
            active === category.value && 'bg-[#F7F7F7]',
          )}
        >
          <span className="flex h-[15px] w-[15px] shrink-0 items-center justify-center text-[#475569]">
            {category.icon}
          </span>
          <span className="flex-1 truncate">{category.label}</span>
          <ChevronRight size={15} className="shrink-0 text-[#989898]" />
        </button>
      ))}
    </div>
  )
}
