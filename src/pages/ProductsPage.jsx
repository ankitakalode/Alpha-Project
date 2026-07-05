import { useState, useMemo, useCallback, memo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { RiLayoutGridLine, RiListCheck2, RiRefreshLine } from 'react-icons/ri'
import { useProductContext } from '../context/ProductContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useUrlState } from '../hooks/useUrlState'
import { useDebouncedValue } from '../hooks/useDebounce'
import { usePagination } from '../hooks/usePagination'
import { useTableColumns } from '../hooks/useTableColumns'
import SearchBar from '../components/ui/SearchBar'
import CategoryFilter from '../components/ui/CategoryFilter'
import Pagination from '../components/ui/Pagination'
import ProductTable from '../components/products/ProductTable'
import ProductCard from '../components/products/ProductCard'
import ColumnCustomizer from '../components/ui/ColumnCustomizer'
import { ErrorState, SearchEmptyState, EmptyState } from '../components/ui/States'
import { ProductCardSkeleton } from '../components/ui/Loaders'
import { SORT_OPTIONS, PRODUCTS_PER_PAGE_OPTIONS } from '../constants'

/* ── View toggle ───────────────────────────────────────── */
const ViewToggle = memo(function ViewToggle({ view, onChange }) {
  return (
    <div
      className="flex items-center border border-neutral-200 rounded-lg overflow-hidden"
      role="group"
      aria-label="View mode"
    >
      {[
        { id: 'table', Icon: RiListCheck2,   label: 'Table view'  },
        { id: 'grid',  Icon: RiLayoutGridLine, label: 'Grid view' },
      ].map(({ id, Icon, label }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-label={label}
          aria-pressed={view === id}
          className={`p-2 transition-colors ${
            view === id
              ? 'bg-neutral-900 text-white'
              : 'bg-white text-neutral-500 hover:bg-neutral-50'
          }`}
        >
          <Icon size={15} aria-hidden="true" />
        </button>
      ))}
    </div>
  )
})

/* ── Page ───────────────────────────────────────────────── */
export default function ProductsPage() {
  const {
    products: allProducts,
    visibleProducts,
    loading,
    error,
    hiddenIds,
    toggleHide,
    categories: allCategories,
    refetch,
  } = useProductContext()

  const { isAdmin } = useAuth()
  const { toast }   = useToast()
  const navigate    = useNavigate()

  const {
    search: urlSearch,
    categories,
    sortBy,
    page,
    pageSize,
    setSearch,
    setCategories,
    setSortBy,
    setPage,
    setPageSize,
    resetFilters,
  } = useUrlState()

  // inputSearch: controlled input value (instant)
  // debouncedSearch: used for filtering AND URL sync (350ms delayed)
  const [inputSearch, debouncedSearch, setInputSearch] = useDebouncedValue(urlSearch, 350)

  // Sync debounced value → URL after it settles
  useEffect(() => {
    if (debouncedSearch !== urlSearch) {
      setSearch(debouncedSearch)
    }
  }, [debouncedSearch]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearchChange = useCallback(
    (val) => setInputSearch(val),
    [setInputSearch]
  )

  const [view, setView] = useState('table')

  // Admins see all products (with hidden highlighted); users only see visible ones
  const sourceProducts = isAdmin ? allProducts : visibleProducts

  const filtered = useMemo(() => {
    let result = [...sourceProducts]

    const q = debouncedSearch.trim().toLowerCase()
    if (q) {
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.brand && p.brand.toLowerCase().includes(q))
      )
    }

    if (categories.length > 0) {
      result = result.filter((p) => categories.includes(p.category))
    }

    if (sortBy && sortBy !== 'default') {
      const [field, dir] = sortBy.split('_')
      const key = field === 'title' ? 'title' : field
      result = [...result].sort((a, b) => {
        const av = a[key]
        const bv = b[key]
        if (typeof av === 'string') {
          return dir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av)
        }
        return dir === 'asc' ? av - bv : bv - av
      })
    }

    return result
  }, [sourceProducts, debouncedSearch, categories, sortBy])

  const { paginatedItems, totalPages, pageNumbers } = usePagination(filtered, page, pageSize)

  // Auto-reset to page 1 if current page exceeds available pages after filtering
  useEffect(() => {
    if (page > totalPages && totalPages > 0) {
      setPage(1)
    }
  }, [totalPages, page, setPage])

  const { columns, visibleColumns, toggleColumn, reorderColumns } = useTableColumns()

  const handleToggleHide = useCallback(
    (id) => {
      const wasHidden = hiddenIds.includes(Number(id))
      toggleHide(id)
      toast.success(wasHidden ? 'Product published.' : 'Product hidden.')
    },
    [hiddenIds, toggleHide, toast]
  )

  const hasActiveFilters =
    debouncedSearch || categories.length > 0 || sortBy !== 'default'

  if (error) return <ErrorState message={error} onRetry={refetch} />

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-neutral-900">Products</h2>
          <p className="text-sm text-neutral-500 mt-0.5">
            {loading
              ? 'Loading…'
              : `${filtered.length.toLocaleString()} product${filtered.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button
          type="button"
          onClick={refetch}
          className="btn-secondary self-start gap-1.5"
          aria-label="Refresh products"
        >
          <RiRefreshLine size={14} aria-hidden="true" />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Toolbar */}
      <div className="card p-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <SearchBar
            value={inputSearch}
            onChange={handleSearchChange}
            placeholder="Search by name, category, brand…"
            className="flex-1 min-w-0"
          />
          <div className="flex items-center gap-2 flex-wrap">
            <CategoryFilter
              categories={allCategories}
              selected={categories}
              onChange={setCategories}
            />

            <label className="sr-only" htmlFor="sort-select">Sort products</label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field w-auto text-sm py-[7px]"
              aria-label="Sort products"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>

            {view === 'table' && (
              <ColumnCustomizer
                columns={columns}
                onToggle={toggleColumn}
                onReorder={reorderColumns}
              />
            )}

            <ViewToggle view={view} onChange={setView} />

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="btn-ghost text-xs text-error-600 hover:text-error-700 hover:bg-error-50"
                aria-label="Clear all filters"
              >
                Clear all
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="card overflow-hidden">
        {/* Table view — shows skeleton rows during load, then data */}
        {view === 'table' && (
          <div className="p-4">
            <ProductTable
              products={paginatedItems}
              loading={loading}
              visibleColumns={visibleColumns}
              sortBy={sortBy}
              onSort={setSortBy}
              isAdmin={isAdmin}
              hiddenIds={hiddenIds}
              onToggleHide={handleToggleHide}
              onRowClick={(id) => navigate(`/products/${id}`)}
            />
            {/* Empty state inside table view */}
            {!loading && filtered.length === 0 && (
              hasActiveFilters
                ? <SearchEmptyState query={debouncedSearch || categories.join(', ')} onClear={resetFilters} />
                : <EmptyState title="No products available" />
            )}
          </div>
        )}

        {/* Grid view */}
        {view === 'grid' && (
          <div className="p-4">
            {loading
              ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {Array.from({ length: pageSize }).map((_, i) => (
                    <ProductCardSkeleton key={i} />
                  ))}
                </div>
              )
              : filtered.length === 0
              ? (
                hasActiveFilters
                  ? <SearchEmptyState query={debouncedSearch || categories.join(', ')} onClear={resetFilters} />
                  : <EmptyState title="No products available" />
              )
              : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {paginatedItems.map((product, i) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isAdmin={isAdmin}
                      isHidden={hiddenIds.includes(product.id)}
                      onToggleHide={handleToggleHide}
                      index={i}
                    />
                  ))}
                </div>
              )}
          </div>
        )}

        {/* Pagination */}
        {!loading && filtered.length > 0 && (
          <div className="px-4 pb-4">
            <Pagination
              page={page}
              totalPages={totalPages}
              pageNumbers={pageNumbers}
              onPageChange={setPage}
              pageSize={pageSize}
              pageSizeOptions={PRODUCTS_PER_PAGE_OPTIONS}
              onPageSizeChange={setPageSize}
              totalItems={filtered.length}
            />
          </div>
        )}
      </div>
    </div>
  )
}
