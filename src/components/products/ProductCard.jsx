import { memo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { RiEyeOffLine, RiEyeLine } from 'react-icons/ri'
import { formatPrice, getStockStatus, slugToTitle, truncate } from '../../utils/helpers'
import StarRating from '../ui/StarRating'

const FALLBACK =
  'https://images.pexels.com/photos/1029243/pexels-photo-1029243.jpeg?auto=compress&cs=tinysrgb&w=400'

function ProductCard({ product, isAdmin, isHidden, onToggleHide, index = 0 }) {
  const navigate = useNavigate()
  const stockStatus = getStockStatus(product.stock)

  const handleClick = useCallback(
    () => navigate(`/products/${product.id}`),
    [navigate, product.id]
  )

  const handleToggle = useCallback(
    (e) => { e.stopPropagation(); onToggleHide?.(product.id) },
    [product.id, onToggleHide]
  )

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0  }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.4) }}
      className={`card overflow-hidden cursor-pointer hover:shadow-card transition-all duration-200 group ${
        isHidden ? 'opacity-50 grayscale' : ''
      }`}
      onClick={handleClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleClick() } }}
      role="button"
      tabIndex={0}
      aria-label={`View ${product.title}${isHidden ? ' (hidden)' : ''}`}
    >
      {/* Image */}
      <div className="relative h-44 bg-neutral-50 overflow-hidden">
        <img
          src={product.thumbnail}
          alt={product.title}
          className="w-full h-full object-contain p-3 transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          onError={(e) => { e.currentTarget.src = FALLBACK }}
          width={200}
          height={176}
        />

        {isAdmin && (
          <button
            type="button"
            onClick={handleToggle}
            className={`absolute top-2 right-2 p-1.5 rounded-lg shadow-soft transition-all
              opacity-0 group-hover:opacity-100 focus-visible:opacity-100 text-xs font-medium ${
              isHidden
                ? 'bg-success-50 text-success-700 hover:bg-success-100'
                : 'bg-white text-neutral-500 hover:text-neutral-700 hover:bg-neutral-50'
            }`}
            aria-label={isHidden ? `Publish ${product.title}` : `Hide ${product.title}`}
            title={isHidden ? 'Publish' : 'Hide'}
          >
            {isHidden
              ? <RiEyeLine   size={14} aria-hidden="true" />
              : <RiEyeOffLine size={14} aria-hidden="true" />}
          </button>
        )}

        {isHidden && (
          <span className="absolute top-2 left-2 badge badge-gray">Hidden</span>
        )}
      </div>

      {/* Body */}
      <div className="p-4">
        <h3 className="text-sm font-semibold text-neutral-900 line-clamp-2 leading-snug mb-1">
          {product.title}
        </h3>
        <p className="text-xs text-neutral-500 mb-3">{slugToTitle(product.category)}</p>

        <div className="flex items-center justify-between">
          <span className="text-base font-bold text-neutral-900">
            {formatPrice(product.price)}
          </span>
          <StarRating rating={product.rating} size={12} />
        </div>

        <div className="mt-2">
          <span className={`badge ${stockStatus.color} text-xs`}>
            {stockStatus.label}
          </span>
        </div>
      </div>
    </motion.article>
  )
}

export default memo(ProductCard)
