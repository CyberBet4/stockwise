import { ChevronLeft, ChevronRight } from '../ui/icons'
import { cn, pageRange } from '../../lib/utils'

interface PaginationProps {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (size: number) => void
  itemLabel?: string
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  itemLabel = 'records',
}: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(total, page * pageSize)
  const range = pageRange(page, pageCount)

  return (
    <div className="flex h-[57px] items-center justify-between border-t border-[#EFEFF3] px-4">
      <div className="flex items-center gap-2 text-[12px] font-medium text-[#475569]">
        {total <= pageSize ? (
          <>
            <span>Showing</span>
            <span className="font-semibold text-[#4B4B4B]">{total}</span>
            <span>
              {total === 1
                ? itemLabel === 'activities'
                  ? 'activity'
                  : itemLabel.replace(/s$/, '')
                : itemLabel}
            </span>
          </>
        ) : (
          <>
            <span>Showing</span>
            {onPageSizeChange ? (
              <div className="relative">
                <select
                  aria-label="Rows per page"
                  value={pageSize}
                  onChange={(event) => onPageSizeChange(Number(event.target.value))}
                  className="h-8 cursor-pointer appearance-none rounded-[10px] border border-[#EFEFF3] bg-white pl-2.5 pr-6 text-[12px] font-medium text-[#475569] focus:border-[#097031] focus:outline-none"
                >
                  {[10, 25, 50].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                <ChevronRight
                  size={12}
                  className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rotate-90 text-[#989898]"
                />
              </div>
            ) : (
              <span className="inline-flex h-8 items-center rounded-[10px] border border-[#EFEFF3] px-2.5">
                {pageSize}
              </span>
            )}
            <span>
              of <span className="font-semibold text-[#4B4B4B]">{total}</span> {itemLabel}
            </span>
            <span className="hidden text-[#989898] sm:inline">
              · {start}–{end}
            </span>
          </>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="flex h-8 w-8 items-center justify-center rounded-[10px] text-[#686868] transition-colors hover:bg-[#F5F5F5] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={15} />
        </button>
        {range.map((item, index) =>
          item === 'ellipsis' ? (
            <span
              key={`ellipsis-${index}`}
              className="flex h-8 w-6 items-center justify-center text-[12px] text-[#989898]"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-label={`Page ${item}`}
              aria-current={item === page ? 'page' : undefined}
              onClick={() => onPageChange(item)}
              className={cn(
                'h-8 min-w-[32px] rounded-[10px] px-2.5 text-[12px] font-medium transition-colors',
                item === page
                  ? 'bg-[#166534] text-white'
                  : 'text-[#475569] hover:bg-[#F5F5F5]',
              )}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          aria-label="Next page"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
          className="flex h-8 w-8 items-center justify-center rounded-[10px] text-[#686868] transition-colors hover:bg-[#F5F5F5] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  )
}
