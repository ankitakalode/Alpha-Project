import { memo, useCallback } from 'react'
import { RiArrowLeftSLine, RiArrowRightSLine } from 'react-icons/ri'

function Pagination({
  page,
  totalPages,
  pageNumbers,
  onPageChange,
  pageSize,
  pageSizeOptions,
  onPageSizeChange,
  totalItems,
}) {
  const handlePrev = useCallback(
    () => { if (page > 1) onPageChange(page - 1) },
    [page, onPageChange]
  )
  const handleNext = useCallback(
    () => { if (page < totalPages) onPageChange(page + 1) },
    [page, totalPages, onPageChange]
  )

  if (totalPages <= 1 && !pageSizeOptions) return null
  if (totalItems === 0) return null

  const start = Math.min((page - 1) * pageSize + 1, totalItems)
  const end   = Math.min(page * pageSize, totalItems)

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-neutral-100">
      {/* Info + per-page */}
      <div className="flex items-center gap-3 text-xs text-neutral-500">
        <span>
          Showing{' '}
          <span className="font-medium text-neutral-700">{start}–{end}</span> of{' '}
          <span className="font-medium text-neutral-700">{totalItems}</span>
        </span>

        {pageSizeOptions && (
          <label className="flex items-center gap-1.5">
            <span>Per page:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="border border-neutral-200 rounded-md px-2 py-1 text-xs bg-white text-neutral-700 focus:outline-none focus:ring-1 focus:ring-primary-500"
              aria-label="Items per page"
            >
              {pageSizeOptions.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      {/* Page buttons */}
      {totalPages > 1 && (
        <nav
          role="navigation"
          aria-label="Pagination"
          className="flex items-center gap-1"
        >
          <button
            onClick={handlePrev}
            disabled={page === 1}
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            aria-label="Go to previous page"
          >
            <RiArrowLeftSLine size={16} aria-hidden="true" />
          </button>

          {pageNumbers.map((num, i) =>
            num === '…' ? (
              <span key={`ellipsis-${i}`} className="px-1 text-xs text-neutral-400 select-none">
                …
              </span>
            ) : (
              <button
                key={num}
                onClick={() => onPageChange(num)}
                aria-current={num === page ? 'page' : undefined}
                aria-label={`Go to page ${num}`}
                className={`w-8 h-8 text-xs font-medium rounded-lg transition-colors ${
                  num === page
                    ? 'bg-primary-600 text-white'
                    : 'text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                {num}
              </button>
            )
          )}

          <button
            onClick={handleNext}
            disabled={page === totalPages}
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            aria-label="Go to next page"
          >
            <RiArrowRightSLine size={16} aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  )
}

export default memo(Pagination)
