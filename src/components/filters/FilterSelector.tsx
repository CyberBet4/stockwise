import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Filter } from '../ui/icons'
import { FilterCategoryMenu } from './FilterCategoryMenu'
import { FilterOptionsMenu } from './FilterOptionsMenu'
import type { FilterCategoryConfig, FilterSelectionMap } from './types'

const CATEGORY_WIDTH = 200
const GAP = 6

interface FilterSelectorProps {
  categories: FilterCategoryConfig[]
  selections: FilterSelectionMap
  onToggle: (category: string, value: string) => void
  ariaLabel?: string
  closeOnToggle?: boolean
  renderPanel?: (
    category: FilterCategoryConfig,
    helpers: { close: () => void },
  ) => React.ReactNode | undefined
}

export function FilterSelector({
  categories,
  selections,
  onToggle,
  ariaLabel = 'Filter',
  closeOnToggle = false,
  renderPanel,
}: FilterSelectorProps) {
  const [open, setOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [coords, setCoords] = useState({ top: 0, left: 0 })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const active = categories.find((category) => category.value === activeCategory)
  const optionsWidth = active?.panelWidth ?? 245

  const position = () => {
    const rect = triggerRef.current?.getBoundingClientRect()
    if (!rect) return
    const panelHeight = 340
    const placeAbove =
      window.innerHeight - rect.bottom < panelHeight && rect.top > panelHeight
    const preferredLeft = rect.right - CATEGORY_WIDTH
    const left = Math.max(8, Math.min(preferredLeft, window.innerWidth - CATEGORY_WIDTH - 8))
    setCoords({
      top: placeAbove ? Math.max(8, rect.top - panelHeight - GAP) : rect.bottom + GAP,
      left,
    })
  }

  const openDropdown = () => {
    position()
    setActiveCategory(null)
    setOpen(true)
  }

  const close = () => setOpen(false)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (
        !triggerRef.current?.contains(event.target as Node) &&
        !panelRef.current?.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onResize = () => setOpen(false)
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  const optionsLeft = coords.left - optionsWidth - GAP
  const placeOptionsLeft = optionsLeft >= 8

  return (
    <div className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => (open ? close() : openDropdown())}
        className="flex h-10 items-center gap-1.5 rounded-[12px] border border-[#E5E7EB] bg-white px-3 text-[12px] font-medium text-[#4B4B4B] shadow-input transition-colors hover:border-[#D0D2D6] hover:bg-[#FBFBFB] focus:border-[#097031] focus:outline-none focus:ring-2 focus:ring-[#086B2E]/12"
      >
        <Filter size={15} className="text-[#686868]" />
        Filter
        <ChevronDown size={14} className="text-[#989898]" />
      </button>

      {open
        ? createPortal(
            <div
              ref={panelRef}
              className="fixed z-[80]"
              style={{ top: coords.top, left: coords.left, width: CATEGORY_WIDTH }}
            >
              <FilterCategoryMenu
                categories={categories}
                active={activeCategory}
                onSelect={(category) => setActiveCategory(category)}
              />

              {active ? (
                <div
                  className="absolute top-0"
                  style={{
                    width: optionsWidth,
                    left: placeOptionsLeft ? -(optionsWidth + GAP) : 0,
                    ...(placeOptionsLeft ? {} : { top: 'calc(100% + 6px)' }),
                  }}
                >
                  {renderPanel?.(active, { close }) ?? (
                    <FilterOptionsMenu
                      key={active.value}
                      category={active}
                      selectedValues={selections[active.value] ?? []}
                      onToggle={(value) => {
                        onToggle(active.value, value)
                        if (closeOnToggle) close()
                      }}
                    />
                  )}
                </div>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}
