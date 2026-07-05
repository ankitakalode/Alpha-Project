import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { parseCategories, parsePage, parsePageSize } from '../utils/url'
import { DEFAULT_PAGE_SIZE } from '../constants'

/**
 * Syncs search / categories / sort / page / pageSize with URL query params.
 * Refreshing the page restores all filter state.
 */
export function useUrlState() {
  const [searchParams, setSearchParams] = useSearchParams()

  const search    = searchParams.get('search')    ?? ''
  const categories = parseCategories(searchParams.get('categories'))
  const sortBy    = searchParams.get('sort')      ?? 'default'
  const page      = parsePage(searchParams.get('page'))
  const pageSize  = parsePageSize(searchParams.get('pageSize'), DEFAULT_PAGE_SIZE)

  const updateParams = useCallback(
    (updates) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          Object.entries(updates).forEach(([key, val]) => {
            if (val === null || val === undefined || val === '' || val === 'default') {
              next.delete(key)
            } else if (Array.isArray(val)) {
              if (val.length === 0) next.delete(key)
              else next.set(key, val.join(','))
            } else {
              next.set(key, String(val))
            }
          })
          return next
        },
        { replace: true }
      )
    },
    [setSearchParams]
  )

  const setSearch     = useCallback((v) => updateParams({ search: v, page: null }), [updateParams])
  const setCategories = useCallback((v) => updateParams({ categories: v, page: null }), [updateParams])
  const setSortBy     = useCallback((v) => updateParams({ sort: v, page: null }), [updateParams])
  const setPage       = useCallback((v) => updateParams({ page: v }), [updateParams])
  const setPageSize   = useCallback((v) => updateParams({ pageSize: v, page: null }), [updateParams])
  const resetFilters  = useCallback(() => setSearchParams({}, { replace: true }), [setSearchParams])

  return {
    search, categories, sortBy, page, pageSize,
    setSearch, setCategories, setSortBy, setPage, setPageSize, resetFilters,
  }
}
