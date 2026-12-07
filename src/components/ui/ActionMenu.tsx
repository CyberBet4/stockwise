import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../lib/utils'

export interface MenuItem {
  label: string
  icon?: React.ReactNode
  onSelect?: () => void
  tone?: 'default' | 'danger'
  disabled?: boolean
  hint?: string
}

interface ActionMenuProps {
  trigger: React.ReactNode
  items: MenuItem[]
  width?: number
  align?: 'start' | 'end'
  ariaLabel?: string
}

export function ActionMenu({
  trigger,
  items,
  width = 224,
  align = 'end',
  ariaLabel = 'Open actions',
}: ActionMenuProps) {
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState({ top: 0, left: 0 })
  const anchorRef = useRef<HTMLSpanElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const position = () => {
    const anchor = anchorRef.current
    if (!anchor) return
    const rect = anchor.getBoundingClientRect()
    const estimatedHeight = Math.min(340, items.length * 39 + 8)
    const spaceBelow = window.innerHeight - rect.bottom
    const placeAbove = spaceBelow < estimatedHeight + 12 && rect.top > estimatedHeight
    const left =
      align === 'end'
        ? Math.min(rect.right - width, window.innerWidth - width - 8)
        : Math.min(rect.left, window.innerWidth - width - 8)
    setCoords({
      top: placeAbove ? rect.top - estimatedHeight - 6 : rect.bottom + 6,
      left: Math.max(8, left),
    })
  }

  const openMenu = () => {
    position()
    setOpen(true)
  }

  useLayoutEffect(() => {
    if (!open || !menuRef.current) return
    const rect = menuRef.current.getBoundingClientRect()
    const maxTop = window.innerHeight - rect.height - 8
    setCoords((current) => ({ ...current, top: Math.max(8, Math.min(current.top, maxTop)) }))
  }, [open])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (
        !menuRef.current?.contains(event.target as Node) &&
        !anchorRef.current?.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onResize = () => setOpen(false)
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  return (
    <>
      <span
        ref={anchorRef}
        className="inline-flex"
        onClick={() => (open ? setOpen(false) : openMenu())}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        {trigger}
      </span>
      {open
        ? createPortal(
            <div
              ref={menuRef}
              role="menu"
              style={{ top: coords.top, left: coords.left, width }}
              className="fixed z-[80] overflow-hidden rounded-[12px] border border-[#D3DCE8] bg-white px-px pb-px pt-[5px] shadow-menu"
            >
              {items.map((item, index) => (
                <button
                  key={`${item.label}-${index}`}
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  title={item.disabled ? item.hint : undefined}
                  onClick={() => {
                    if (item.disabled) return
                    item.onSelect?.()
                    setOpen(false)
                  }}
                  className={cn(
                    'flex h-[39px] w-full items-center gap-1.5 border-b border-[#E5E5EB] px-4 text-left text-[12px] font-medium transition-colors last:border-b-0',
                    item.disabled
                      ? 'cursor-not-allowed text-[#B9B9B9] hover:bg-transparent'
                      : item.tone === 'danger'
                        ? 'text-[#DC2626] hover:bg-[#FEF2F2]'
                        : 'text-[#475569] hover:bg-[#F7F7F7]',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-[15px] w-[15px] shrink-0 items-center justify-center',
                      item.disabled
                        ? 'text-[#C3C3C3]'
                        : item.tone === 'danger'
                          ? 'text-[#DC2626]'
                          : 'text-[#475569]',
                    )}
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
