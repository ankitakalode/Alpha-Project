import { useMemo } from 'react'

/**
 * Returns paginated slice, total pages, and page-number array
 * (with '…' ellipsis placeholders) for the given items list.
 */
export function usePagination(items, page, pageSize) {
  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(items.length / pageSize)),
    [items.length, pageSize]
  )

  const paginatedItems = useMemo(() => {
    const start = (page - 1) * pageSize
    return items.slice(start, start + pageSize)
  }, [items, page, pageSize])

  const pageNumbers = useMemo(() => {
    const delta = 2
    const left = Math.max(1, page - delta)
    const right = Math.min(totalPages, page + delta)
    const range = []

    if (left > 1) { range.push(1); if (left > 2) range.push('…') }
    for (let i = left; i <= right; i++) range.push(i)
    if (right < totalPages) { if (right < totalPages - 1) range.push('…'); range.push(totalPages) }

    return range
  }, [page, totalPages])

  return { paginatedItems, totalPages, pageNumbers }
}
