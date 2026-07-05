import { memo, useCallback } from 'react'
import { RiArrowUpSLine, RiArrowDownSLine, RiEyeOffLine, RiEyeLine } from 'react-icons/ri'
import { formatPrice, getStockStatus, slugToTitle, truncate } from '../../utils/helpers'
import StarRating from '../ui/StarRating'
import { TableRowSkeleton } from '../ui/Loaders'

const FALLBACK =
  'https://images.pexels.com/photos/1029243/pexels-photo-1029243.jpeg?auto=compress&cs=tinysrgb&w=80'

/* ─────────────── Sort icon ─────────────── */
function SortIcon({ column, sortBy }) {
  if (!column.sortable) return null
  const [field, dir] = sortBy ? sortBy.split('_') : []
  const active = field === column.id
  return (
    <span
      className={`ml-1 inline-flex ${active ? 'text-primary-600' : 'text-neutral-300'}`}
      aria-hidden="true"
    >
      {active && dir === 'desc'
        ? <RiArrowDownSLine size={13} className="inline" />
        : <RiArrowUpSLine   size={13} className="inline" />}
    </span>
  )
}

/* ─────────────── Single row ─────────────── */
function ProductRow({ product, visibleColumns, isAdmin, isHidden, onToggleHide, onRowClick }) {
  const stockStatus = getStockStatus(product.stock)

  const handleToggle = useCallback(
    (e) => { e.stopPropagation(); onToggleHide(product.id) },
    [product.id, onToggleHide]
  )

  return (
    <tr
      className={`border-b border-neutral-100 hover:bg-neutral-50/80 cursor-pointer transition-colors ${
        isHidden ? 'opacity-50' : ''
      }`}
      onClick={() => onRowClick(product.id)}
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') onRowClick(product.id) }}
      role="row"
      aria-label={product.title}
    >
      {visibleColumns.map((col) => {
        switch (col.id) {
          case 'image':
            return (
              <td key="image" className="px-4 py-3">
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-neutral-100 flex-shrink-0">
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    onError={(e) => { e.currentTarget.src = FALLBACK }}
                    width={40}
                    height={40}
                  />
                </div>
              </td>
            )
          case 'title':
            return (
              <td key="title" className="px-4 py-3 max-w-[200px]">
                <p className="text-sm font-medium text-neutral-900 truncate">
                  {truncate(product.title, 40)}
                </p>
              </td>
            )
          case 'category':
            return (
              <td key="category" className="px-4 py-3">
                <span className="badge badge-gray whitespace-nowrap">
                  {slugToTitle(product.category)}
                </span>
              </td>
            )
          case 'price':
            return (
              <td key="price" className="px-4 py-3 whitespace-nowrap">
                <span className="text-sm font-semibold text-neutral-900">
                  {formatPrice(product.price)}
                </span>
              </td>
            )
          case 'rating':
            return (
              <td key="rating" className="px-4 py-3">
                <StarRating rating={product.rating} size={13} />
              </td>
            )
          case 'stock':
            return (
              <td key="stock" className="px-4 py-3 whitespace-nowrap">
                <span className={`badge ${stockStatus.color}`}>{stockStatus.label}</span>
                <span className="ml-1.5 text-xs text-neutral-400">({product.stock})</span>
              </td>
            )
          case 'brand':
            return (
              <td key="brand" className="px-4 py-3">
                <span className="text-sm text-neutral-600">{product.brand || '—'}</span>
              </td>
            )
          case 'actions':
            return (
              <td key="actions" className="px-4 py-3">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={handleToggle}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      isHidden
                        ? 'text-success-700 bg-success-50 hover:bg-success-100'
                        : 'text-neutral-500 bg-neutral-100 hover:bg-neutral-200'
                    }`}
                    title={isHidden ? 'Publish product' : 'Hide product'}
                    aria-label={isHidden ? `Publish ${product.title}` : `Hide ${product.title}`}
                  >
                    {isHidden
                      ? <><RiEyeLine   size={13} aria-hidden="true" />Publish</>
                      : <><RiEyeOffLine size={13} aria-hidden="true" />Hide</>}
                  </button>
                )}
              </td>
            )
          default:
            return null
        }
      })}
    </tr>
  )
}

const MemoProductRow = memo(ProductRow)

/* ─────────────── Table ─────────────── */
function ProductTable({
  products,
  loading,
  visibleColumns,
  sortBy,
  onSort,
  isAdmin,
  hiddenIds = [],
  onToggleHide,
  onRowClick,
}) {
  const handleHeaderClick = useCallback(
    (col) => {
      if (!col.sortable) return
      const [curField, curDir] = sortBy ? sortBy.split('_') : []
      let next = `${col.id}_asc`
      if (curField === col.id) next = curDir === 'asc' ? `${col.id}_desc` : 'default'
      onSort(next)
    },
    [sortBy, onSort]
  )

  return (
    <div className="overflow-x-auto -mx-4 sm:mx-0">
      <table
        className="w-full text-left min-w-[640px]"
        role="grid"
        aria-label="Products table"
      >
        <thead>
          <tr className="border-b border-neutral-200 bg-neutral-50/50">
            {visibleColumns.map((col) => (
              <th
                key={col.id}
                scope="col"
                onClick={() => handleHeaderClick(col)}
                className={`px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider whitespace-nowrap select-none ${
                  col.sortable
                    ? 'cursor-pointer hover:text-neutral-700 transition-colors'
                    : ''
                }`}
                aria-sort={
                  sortBy?.startsWith(col.id)
                    ? sortBy.endsWith('asc') ? 'ascending' : 'descending'
                    : undefined
                }
              >
                {col.label}
                <SortIcon column={col} sortBy={sortBy} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <TableRowSkeleton key={i} cols={visibleColumns.length} />
              ))
            : products.map((product) => (
                <MemoProductRow
                  key={product.id}
                  product={product}
                  visibleColumns={visibleColumns}
                  isAdmin={isAdmin}
                  isHidden={hiddenIds.includes(product.id)}
                  onToggleHide={onToggleHide}
                  onRowClick={onRowClick}
                />
              ))}
        </tbody>
      </table>
    </div>
  )
}

export default memo(ProductTable)
