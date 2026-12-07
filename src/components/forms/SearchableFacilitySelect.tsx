import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, Search } from '../ui/icons'
import { cn } from '../../lib/utils'
import type { Facility } from '../../types'

interface SearchableFacilitySelectProps {
  id?: string
  facilities: Facility[]
  value: string
  onChange: (facilityName: string) => void
  invalid?: boolean
  placeholder?: string
  ariaLabel?: string
}

export function FacilitySearchEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-7">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F5F5] text-[#989898]">
        <Search size={16} />
      </span>
      <p className="mt-2 text-center text-[11px] font-medium leading-[1.5] text-[#989898]">
        No facility found, try a different keyword
      </p>
    </div>
  )
}

export function SearchableFacilitySelect({
  facilities,
  value,
  onChange,
  invalid = false,
  placeholder = 'Select a facility',
  ariaLabel = 'Select facility',
}: SearchableFacilitySelectProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0 })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return facilities
    return facilities.filter((facility) => facility.name.toLowerCase().includes(query))
  }, [facilities, search])

  const position = () => {
    const rect = triggerRef.current?.getBoundingClientRect()
    if (!rect) return
    const menuHeight = 286
    const spaceBelow = window.innerHeight - rect.bottom
    const placeAbove = spaceBelow < menuHeight && rect.top > menuHeight
    setCoords({
      top: placeAbove ? rect.top - menuHeight - 6 : rect.bottom + 6,
      left: rect.left,
      width: rect.width,
    })
  }

  const openMenu = () => {
    position()
    setSearch('')
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    searchRef.current?.focus()
    const onPointerDown = (event: MouseEvent) => {
      if (
        !triggerRef.current?.contains(event.target as Node) &&
        !menuRef.current?.contains(event.target as Node)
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

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        onClick={() => (open ? setOpen(false) : openMenu())}
        className={cn(
          'flex h-[46px] w-full items-center gap-2 rounded-[14px] border bg-white px-[14px] text-left shadow-input transition-colors focus:border-[#097031] focus:outline-none focus:ring-2 focus:ring-[#086B2E]/15',
          invalid ? 'border-[#DC2626]' : 'border-[#D0D2D6]',
        )}
      >
        <span
          className={cn(
            'min-w-0 flex-1 truncate text-[13px] font-medium',
            value ? 'text-[#1E1E1E]' : 'text-[#B9B9B9]',
          )}
        >
          {value || placeholder}
        </span>
        <ChevronDown
          size={16}
          strokeWidth={1.8}
          className={cn('shrink-0 text-[#686868] transition-transform', open && 'rotate-180')}
        />
      </button>

      {open
        ? createPortal(
            <div
              ref={menuRef}
              style={{ top: coords.top, left: coords.left, width: coords.width }}
              className="fixed z-[90] overflow-hidden rounded-[12px] border border-[#D3DCE8] bg-white shadow-menu"
            >
              <div className="border-b border-[#EFEFF3] p-2">
                <div className="relative">
                  <Search
                    size={14}
                    className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#989898]"
                  />
                  <input
                    ref={searchRef}
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Escape') {
                        event.stopPropagation()
                        setOpen(false)
                      }
                    }}
                    placeholder="Search facilities"
                    aria-label="Search facilities"
                    className="h-8 w-full rounded-[8px] border border-transparent bg-[#F7F7F7] pl-8 pr-2 text-[11.5px] font-medium text-[#1E1E1E] placeholder:text-[#B9B9B9] focus:border-[#097031] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="sw-scroll max-h-[236px] overflow-y-auto" role="listbox">
                {filtered.length ? (
                  filtered.map((facility) => {
                    const isSelected = facility.name === value
                    return (
                      <button
                        key={facility.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          onChange(facility.name)
                          setOpen(false)
                        }}
                        className={cn(
                          'flex w-full items-center gap-2.5 border-b border-[#E5E5EB] px-3 py-2 text-left transition-colors last:border-b-0',
                          isSelected ? 'bg-[#F0F5F2]' : 'hover:bg-[#F7F7F7]',
                        )}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12px] font-medium text-[#1E1E1E]">
                            {facility.name}
                          </span>
                          <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                            {facility.type}
                          </span>
                        </span>
                        {isSelected ? (
                          <Check size={14} className="shrink-0 text-[#166534]" />
                        ) : null}
                      </button>
                    )
                  })
                ) : (
                  <FacilitySearchEmptyState />
                )}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
