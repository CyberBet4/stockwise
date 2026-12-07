import { AppliedFilterChip } from '../../components/filters/AppliedFilterChip'
import { FilterSelector } from '../../components/filters/FilterSelector'
import { FilterToolbar } from '../../components/filters/FilterToolbar'
import { SearchInput } from '../../components/ui/Field'
import type { FilterCategoryConfig, FilterSelectionMap } from '../../components/filters/types'
import type { AppliedFilterEntry } from './masterDataUtils'

interface MasterDataToolbarProps {
  query: string
  onQueryChange: (value: string) => void
  searchPlaceholder: string
  searchAriaLabel: string
  searchWidth?: string
  categories: FilterCategoryConfig[]
  selections: FilterSelectionMap
  onToggle: (category: string, value: string) => void
  chips: AppliedFilterEntry[]
  filterAriaLabel: string
}

export function MasterDataToolbar({
  query,
  onQueryChange,
  searchPlaceholder,
  searchAriaLabel,
  searchWidth = 'w-[300px]',
  categories,
  selections,
  onToggle,
  chips,
  filterAriaLabel,
}: MasterDataToolbarProps) {
  return (
    <FilterToolbar
      search={
        <SearchInput
          value={query}
          onChange={onQueryChange}
          placeholder={searchPlaceholder}
          ariaLabel={searchAriaLabel}
          className={`${searchWidth} shrink-0`}
        />
      }
      chips={chips.map((chip) => (
        <AppliedFilterChip
          key={chip.key}
          category={chip.category}
          categoryLabel={chip.categoryLabel}
          valueLabel={chip.valueLabel}
          onRemove={chip.onRemove}
        />
      ))}
      filter={
        <FilterSelector
          categories={categories}
          selections={selections}
          onToggle={onToggle}
          ariaLabel={filterAriaLabel}
        />
      }
    />
  )
}
