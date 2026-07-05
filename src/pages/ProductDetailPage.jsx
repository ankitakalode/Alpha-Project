import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { RiArrowLeftLine, RiEyeOffLine, RiEyeLine } from 'react-icons/ri'
import { fetchProductById } from '../services/api'
import { useProductContext } from '../context/ProductContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { formatPrice, getStockStatus, slugToTitle } from '../utils/helpers'
import ImageCarousel from '../components/ui/ImageCarousel'
import StarRating from '../components/ui/StarRating'
import { ErrorState } from '../components/ui/States'

const FALLBACK =
  'https://images.pexels.com/photos/1029243/pexels-photo-1029243.jpeg?auto=compress&cs=tinysrgb&w=400'

/* ── Skeleton ── */
function DetailSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" aria-hidden="true">
      <div className="skeleton aspect-square rounded-2xl" />
      <div className="space-y-4">
        <div className="skeleton h-7 w-3/4 rounded" />
        <div className="skeleton h-4 w-1/2 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-5/6 rounded" />
        <div className="skeleton h-9 w-28 rounded" />
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-16 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  )
}

/* ── Info tile ── */
function InfoTile({ label, children, span = false }) {
  return (
    <div className={`bg-neutral-50 rounded-xl p-3.5 ${span ? 'col-span-2' : ''}`}>
      <p className="text-xs font-medium text-neutral-500 mb-0.5">{label}</p>
      <div className="text-sm font-semibold text-neutral-900">{children}</div>
    </div>
  )
}

/* ── Page ── */
export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isHidden, toggleHide } = useProductContext()
  const { isAdmin } = useAuth()
  const { toast }   = useToast()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  const load = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setError(null)
    try {
      const data = await fetchProductById(id)
      setProduct(data)
    } catch (err) {
      setError(err.message || 'Failed to load product.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    load()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [load])

  const hidden = product ? isHidden(product.id) : false

  const handleToggleHide = useCallback(() => {
    if (!product) return
    toggleHide(product.id)
    toast.success(hidden ? 'Product published.' : 'Product hidden.')
  }, [product, hidden, toggleHide, toast])

  const stockStatus = product ? getStockStatus(product.stock) : null

  const images = product
    ? product.images?.filter(Boolean).length
      ? product.images
      : [product.thumbnail].filter(Boolean)
    : []

  return (
    <div className="space-y-6">
      {/* Back bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="btn-ghost gap-1.5 -ml-2"
          aria-label="Go back to previous page"
        >
          <RiArrowLeftLine size={16} aria-hidden="true" />
          Back
        </button>

        {isAdmin && product && !loading && (
          <button
            type="button"
            onClick={handleToggleHide}
            className={`btn-secondary gap-2 ${
              hidden ? 'border-success-400 text-success-700 bg-success-50 hover:bg-success-100' : ''
            }`}
            aria-label={hidden ? 'Publish this product' : 'Hide this product'}
          >
            {hidden
              ? <><RiEyeLine    size={15} aria-hidden="true" />Publish</>
              : <><RiEyeOffLine size={15} aria-hidden="true" />Hide Product</>}
          </button>
        )}
      </div>

      {/* Content */}
      {loading && <DetailSkeleton />}

      {!loading && error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && product && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0  }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8"
        >
          {/* Left – carousel */}
          <ImageCarousel images={images} title={product.title} />

          {/* Right – details */}
          <div className="space-y-5">
            {/* Badges + title */}
            <div>
              <div className="flex flex-wrap gap-2 mb-2">
                <span className="badge badge-blue">{slugToTitle(product.category)}</span>
                {hidden && <span className="badge badge-gray">Hidden from users</span>}
              </div>
              <h2 className="text-2xl font-bold text-neutral-900 leading-tight">
                {product.title}
              </h2>
              {product.brand && (
                <p className="text-sm text-neutral-500 mt-1">
                  by <span className="font-medium text-neutral-700">{product.brand}</span>
                </p>
              )}
              <div className="mt-2.5">
                <StarRating rating={product.rating} size={16} />
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl font-bold text-neutral-900">
                {formatPrice(product.price)}
              </span>
              {product.discountPercentage > 0 && (
                <span className="badge badge-green text-sm">
                  −{Number(product.discountPercentage).toFixed(0)}% OFF
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-sm text-neutral-600 leading-relaxed">{product.description}</p>

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-3">
              <InfoTile label="Stock">
                <span>{product.stock} units</span>
                <span className={`badge ${stockStatus.color} ml-2 text-xs`}>
                  {stockStatus.label}
                </span>
              </InfoTile>

              <InfoTile label="Brand">
                {product.brand || 'N/A'}
              </InfoTile>

              {product.sku && (
                <InfoTile label="SKU">
                  <span className="font-mono tracking-tight">{product.sku}</span>
                </InfoTile>
              )}

              {product.weight && (
                <InfoTile label="Weight">
                  {product.weight}g
                </InfoTile>
              )}

              {product.warrantyInformation && (
                <InfoTile label="Warranty" span>
                  {product.warrantyInformation}
                </InfoTile>
              )}

              {product.shippingInformation && (
                <InfoTile label="Shipping" span>
                  {product.shippingInformation}
                </InfoTile>
              )}
            </div>

            {/* Return policy */}
            {product.returnPolicy && (
              <div className="bg-primary-50 border border-primary-100 rounded-xl p-3.5">
                <p className="text-xs font-semibold text-primary-700 mb-0.5">Return Policy</p>
                <p className="text-sm text-primary-800">{product.returnPolicy}</p>
              </div>
            )}

            {/* Tags */}
            {product.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5" aria-label="Product tags">
                {product.tags.map((tag) => (
                  <span key={tag} className="badge badge-gray capitalize">{tag}</span>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Reviews */}
      {!loading && !error && product?.reviews?.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0  }}
          transition={{ duration: 0.3, delay: 0.1 }}
          aria-label="Customer reviews"
          className="card p-5"
        >
          <h3 className="text-base font-semibold text-neutral-900 mb-4">
            Customer Reviews ({product.reviews.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {product.reviews.map((review, i) => (
              <div key={i} className="bg-neutral-50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-neutral-900 truncate">
                    {review.reviewerName}
                  </span>
                  <StarRating rating={review.rating} showValue={false} size={12} />
                </div>
                <p className="text-xs text-neutral-600 leading-relaxed">{review.comment}</p>
                <p className="text-xs text-neutral-400 mt-2">
                  {new Date(review.date).toLocaleDateString('en-US', {
                    year: 'numeric', month: 'short', day: 'numeric',
                  })}
                </p>
              </div>
            ))}
          </div>
        </motion.section>
      )}
    </div>
  )
}
