import { useCallback, useMemo, useState } from 'react'
import type { FilterCategoryConfig, FilterSelectionMap } from '../../components/filters/types'
import type {
  ItemCategory,
  MeasurementUnit,
  RegisteredFacility,
  UnitConversion,
} from '../../types'

export interface AppliedFilterEntry {
  key: string
  category: string
  categoryLabel: string
  valueLabel: string
  onRemove: () => void
}

export function useFilterState() {
  const [selections, setSelections] = useState<FilterSelectionMap>({})

  const toggle = useCallback((category: string, value: string) => {
    setSelections((current) => {
      const values = current[category] ?? []
      return {
        ...current,
        [category]: values.includes(value)
          ? values.filter((item) => item !== value)
          : [...values, value],
      }
    })
  }, [])

  const clear = useCallback(() => setSelections({}), [])

  return { selections, toggle, clear }
}

export function buildAppliedFilters(
  categories: FilterCategoryConfig[],
  selections: FilterSelectionMap,
  onToggle: (category: string, value: string) => void,
): AppliedFilterEntry[] {
  return categories.flatMap((category) =>
    (selections[category.value] ?? []).map((value) => {
      const option = category.options.find((item) => item.value === value)
      return {
        key: `${category.value}-${value}`,
        category: category.value,
        categoryLabel: category.label,
        valueLabel: option?.label ?? value,
        onRemove: () => onToggle(category.value, value),
      }
    }),
  )
}

export function usePagination<T>(rows: T[], initialPageSize = 10) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const pageRows = useMemo(
    () => rows.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [rows, currentPage, pageSize],
  )

  return { page: currentPage, setPage, pageSize, setPageSize, pageRows }
}

export function matchesSelected(selected: string[] | undefined, ...candidates: string[]) {
  if (!selected?.length) return true
  return candidates.some((value) => Boolean(value) && selected.includes(value))
}

export function getConversion(unitId: string, conversions: UnitConversion[]) {
  return conversions.find((conversion) => conversion.fromUnitId === unitId)
}

export function conversionLabel(
  from: MeasurementUnit,
  factor: number,
  to: MeasurementUnit,
) {
  const formatted = Number.isInteger(factor)
    ? factor.toLocaleString('en-NG')
    : factor.toLocaleString('en-NG', { maximumFractionDigits: 4 })
  const target = factor === 1 ? to.name : to.pluralName
  return `1 ${from.name} = ${formatted} ${target}`
}

export function unitRuleLabel(
  unit: MeasurementUnit,
  units: MeasurementUnit[],
  conversions: UnitConversion[],
) {
  const conversion = getConversion(unit.id, conversions)
  if (!conversion) return unit.type === 'Base' ? 'Base unit' : 'Not configured'
  const to = units.find((item) => item.id === conversion.toUnitId)
  if (!to) return 'Not configured'
  return conversionLabel(unit, conversion.factor, to)
}

export function descendantCategoryIds(categories: ItemCategory[], categoryId: string) {
  const ids = new Set<string>()
  const collect = (parentId: string) => {
    categories
      .filter((category) => category.parentId === parentId)
      .forEach((category) => {
        if (ids.has(category.id)) return
        ids.add(category.id)
        collect(category.id)
      })
  }
  collect(categoryId)
  return ids
}

export function descendantFacilityIds(
  facilities: RegisteredFacility[],
  facilityId: string,
) {
  const ids = new Set<string>()
  const collect = (parentId: string) => {
    facilities
      .filter((facility) => facility.parentFacilityId === parentId)
      .forEach((facility) => {
        if (ids.has(facility.id)) return
        ids.add(facility.id)
        collect(facility.id)
      })
  }
  collect(facilityId)
  return ids
}
