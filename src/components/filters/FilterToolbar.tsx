import React from 'react'
import { cn } from '../../lib/utils'

interface FilterToolbarProps {
  search: React.ReactNode
  chips: React.ReactNode
  filter: React.ReactNode
  className?: string
}

/**
 * Shared search + applied-chip + filter toolbar.
 *
 * Search stays on the left, the Filter selector stays anchored right, and the
 * chip list occupies the space between them. Chips never wrap: when they
 * exceed the available width only the chip area scrolls horizontally.
 */
export function FilterToolbar({ search, chips, filter, className }: FilterToolbarProps) {
  return (
    <div className={cn('flex h-10 min-w-0 items-center gap-2', className)}>
      <div className="shrink-0">{search}</div>
      <div className="filter-chip-scroll h-10 min-w-0 flex-1 overflow-x-auto overflow-y-hidden">
        <div className="ml-auto flex h-full w-max flex-nowrap items-center gap-2 whitespace-nowrap">
          {chips}
        </div>
      </div>
      <div className="shrink-0">{filter}</div>
    </div>
  )
}
