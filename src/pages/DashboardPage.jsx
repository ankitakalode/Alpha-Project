import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  RiShoppingBagLine,
  RiStarLine,
  RiMoneyDollarCircleLine,
  RiEyeOffLine,
  RiArrowRightLine,
} from 'react-icons/ri'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import { useProductContext } from '../context/ProductContext'
import StatCard from '../components/ui/StatCard'
import { CardSkeleton } from '../components/ui/Loaders'
import { ErrorState } from '../components/ui/States'
import StarRating from '../components/ui/StarRating'
import {
  formatPrice, formatNumber, truncate, slugToTitle,
  getAverageRating, getTotalInventoryValue,
  getCategoryDistribution, getStockStatus,
} from '../utils/helpers'
import { CHART_COLORS } from '../constants'

const tooltipStyle = {
  background: '#fff',
  border: '1px solid #e4e4e7',
  borderRadius: '8px',
  fontSize: 12,
  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.07)',
}

function RecentRow({ product }) {
  const status = getStockStatus(product.stock)
  return (
    <Link
      to={`/products/${product.id}`}
      className="flex items-center gap-3 py-2.5 px-2 -mx-2 rounded-lg hover:bg-neutral-50 transition-colors group"
      aria-label={product.title}
    >
      <div className="w-9 h-9 rounded-lg bg-neutral-100 overflow-hidden flex-shrink-0">
        <img
          src={product.thumbnail}
          alt=""
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src =
              'https://images.pexels.com/photos/1029243/pexels-photo-1029243.jpeg?auto=compress&cs=tinysrgb&w=80'
          }}
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-neutral-900 truncate">{truncate(product.title, 34)}</p>
        <p className="text-xs text-neutral-500">{slugToTitle(product.category)}</p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="text-sm font-semibold text-neutral-900">{formatPrice(product.price)}</span>
        <span className={`badge ${status.color} hidden sm:inline-flex`}>{status.label}</span>
        <RiArrowRightLine
          size={13}
          className="text-neutral-300 group-hover:text-neutral-500 transition-colors"
          aria-hidden="true"
        />
      </div>
    </Link>
  )
}

export default function DashboardPage() {
  const { products, visibleProducts, loading, error, hiddenIds, refetch } = useProductContext()

  const stats = useMemo(() => {
    if (!products.length) return null
    return {
      total:     products.length,
      visible:   visibleProducts.length,
      hidden:    hiddenIds.length,
      avgRating: getAverageRating(products),
      invValue:  getTotalInventoryValue(products),
      catCount:  new Set(products.map((p) => p.category)).size,
    }
  }, [products, visibleProducts, hiddenIds])

  const categoryData = useMemo(
    () => getCategoryDistribution(products).slice(0, 8),
    [products]
  )

  const recentProducts = useMemo(() => products.slice(0, 6), [products])

  const topRated = useMemo(
    () => [...products].sort((a, b) => b.rating - a.rating).slice(0, 5),
    [products]
  )

  if (error) return <ErrorState message={error} onRetry={refetch} />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-neutral-900">Overview</h2>
        <p className="text-sm text-neutral-500 mt-0.5">
          Monitor your product catalog at a glance.
        </p>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
          : (
            <>
              <StatCard index={0} label="Total Products"   value={formatNumber(stats?.total    ?? 0)} sub={`${stats?.catCount ?? 0} categories`}   Icon={RiShoppingBagLine}       color="blue"   />
              <StatCard index={1} label="Avg. Rating"      value={(stats?.avgRating ?? 0).toFixed(2)} sub="Out of 5.0"                               Icon={RiStarLine}              color="yellow" />
              <StatCard index={2} label="Inventory Value"  value={formatPrice(stats?.invValue  ?? 0)} sub="Total stock value"                        Icon={RiMoneyDollarCircleLine} color="green"  />
              <StatCard index={3} label="Hidden Products"  value={formatNumber(stats?.hidden   ?? 0)} sub={`${stats?.visible ?? 0} published`}       Icon={RiEyeOffLine}            color="red"    />
            </>
          )}
      </div>

      {/* ── Charts row ── */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        {/* Category chart */}
        <div className="xl:col-span-3 card p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900">Products by Category</h3>
              <p className="text-xs text-neutral-500 mt-0.5">Top 8 categories</p>
            </div>
            <Link
              to="/analytics"
              className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
            >
              Full analytics
              <RiArrowRightLine size={12} aria-hidden="true" />
            </Link>
          </div>

          {loading
            ? <div className="h-52 skeleton rounded-lg" />
            : (
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={categoryData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: '#71717a' }}
                    tickLine={false}
                    axisLine={false}
                    angle={-28}
                    textAnchor="end"
                    height={52}
                    interval={0}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#71717a' }}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#f4f4f5' }} />
                  <Bar dataKey="value" name="Products" radius={[4, 4, 0, 0]}>
                    {categoryData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
        </div>

        {/* Top rated */}
        <div className="xl:col-span-2 card p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-neutral-900">Top Rated</h3>
            <p className="text-xs text-neutral-500 mt-0.5">Highest rated products</p>
          </div>

          {loading
            ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-9 h-9 skeleton rounded-lg flex-shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="skeleton h-3 w-3/4 rounded" />
                      <div className="skeleton h-3 w-1/2 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            )
            : (
              <div className="space-y-0.5">
                {topRated.map((product, i) => (
                  <Link
                    key={product.id}
                    to={`/products/${product.id}`}
                    className="flex items-center gap-3 py-2 px-2 -mx-2 rounded-lg hover:bg-neutral-50 transition-colors group"
                    aria-label={product.title}
                  >
                    <span className="text-xs font-bold text-neutral-300 w-4 flex-shrink-0 text-center">
                      {i + 1}
                    </span>
                    <div className="w-9 h-9 rounded-lg bg-neutral-100 overflow-hidden flex-shrink-0">
                      <img
                        src={product.thumbnail}
                        alt=""
                        className="w-full h-full object-cover"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src =
                            'https://images.pexels.com/photos/1029243/pexels-photo-1029243.jpeg?auto=compress&cs=tinysrgb&w=80'
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-neutral-900 truncate">
                        {truncate(product.title, 26)}
                      </p>
                      <StarRating rating={product.rating} size={11} />
                    </div>
                    <span className="text-xs font-semibold text-neutral-700 flex-shrink-0">
                      {formatPrice(product.price)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
        </div>
      </div>

      {/* ── Recent products ── */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-neutral-900">Recent Products</h3>
            <p className="text-xs text-neutral-500 mt-0.5">Latest items in the catalog</p>
          </div>
          <Link
            to="/products"
            className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
          >
            View all
            <RiArrowRightLine size={12} aria-hidden="true" />
          </Link>
        </div>

        {loading
          ? (
            <div className="space-y-1">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 py-2.5">
                  <div className="w-9 h-9 skeleton rounded-lg flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="skeleton h-3.5 w-48 rounded" />
                    <div className="skeleton h-3 w-24 rounded" />
                  </div>
                  <div className="skeleton h-4 w-16 rounded flex-shrink-0" />
                </div>
              ))}
            </div>
          )
          : (
            <div>
              {recentProducts.map((product) => (
                <RecentRow key={product.id} product={product} />
              ))}
            </div>
          )}
      </div>
    </div>
  )
}
