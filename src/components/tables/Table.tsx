import React from 'react'
import { MoreHorizontal } from '../ui/icons'
import { cn } from '../../lib/utils'
import { IconButton } from '../ui/Button'

export function TableShell({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-white',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function Table({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <table className={cn('w-full table-fixed border-separate border-spacing-0', className)}>
      {children}
    </table>
  )
}

interface CellProps {
  children?: React.ReactNode
  align?: 'left' | 'center' | 'right'
  className?: string
  colSpan?: number
}

export function Th({ children, align = 'left', className, colSpan }: CellProps) {
  return (
    <th
      colSpan={colSpan}
      scope="col"
      className={cn(
        'h-[45px] border-b border-r border-[#EFEFF3] bg-[#FCFCFC] px-4 py-2 text-[13px] font-medium text-[#4B4B4B] last:border-r-0',
        align === 'left' && 'text-left',
        align === 'center' && 'text-center',
        align === 'right' && 'text-right',
        className,
      )}
    >
      {children}
    </th>
  )
}

export function Td({ children, align = 'left', className, colSpan }: CellProps) {
  return (
    <td
      colSpan={colSpan}
      className={cn(
        'h-[47px] border-b border-r border-[#EFEFF3] px-4 py-[10px] align-middle text-[13px] font-medium text-[#686868] last:border-r-0',
        align === 'left' && 'text-left',
        align === 'center' && 'text-center',
        align === 'right' && 'text-right',
        className,
      )}
    >
      {children}
    </td>
  )
}

export function Tr({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <tr className={cn('group transition-colors hover:bg-[#FBFCFB]', className)}>{children}</tr>
  )
}

export function RowActionButton({ onClick }: { onClick: (event: React.MouseEvent) => void }) {
  return (
    <IconButton
      label="Open row actions"
      variant="secondary"
      size="sm"
      onClick={onClick}
      className="h-7 w-7 rounded-[8px] border-[#E5E7EB]"
    >
      <MoreHorizontal size={15} />
    </IconButton>
  )
}

export function TableEmpty({
  colSpan,
  title = 'No results found',
  description = 'Try adjusting your search or filters.',
}: {
  colSpan: number
  title?: string
  description?: string
}) {
  return (
    <tr>
      <td colSpan={colSpan} className="border-b border-[#EFEFF3] px-4 py-14 text-center">
        <p className="text-[13px] font-semibold text-[#1E1E1E]">{title}</p>
        <p className="mt-1 text-[12px] text-[#686868]">{description}</p>
      </td>
    </tr>
  )
}
