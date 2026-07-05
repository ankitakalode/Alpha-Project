import { useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts'
import {
  RiShoppingBagLine, RiStarLine,
  RiMoneyDollarCircleLine, RiPieChartLine,
} from 'react-icons/ri'
import { useProductContext } from '../context/ProductContext'
import StatCard from '../components/ui/StatCard'
import { CardSkeleton } from '../components/ui/Loaders'
import { ErrorState } from '../components/ui/States'
import {
  formatPrice, formatNumber, slugToTitle,
  getAverageRating, getTotalInventoryValue,
  getCategoryDistribution, getPriceRangeData, getRatingDistribution,
} from '../utils/helpers'
import { CHART_COLORS } from '../constants'

const TOOLTIP_STYLE = {
  background: '#fff',
  border: '1px solid #e4e4e7',
  borderRadius: '8px',
  fontSize: 12,
  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.07)',
}

function ChartCard({ title, subtitle, loading, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="card p-5"
    >
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-neutral-900">{title}</h3>
        {subtitle && <p className="text-xs text-neutral-500 mt-0.5">{subtitle}</p>}
      </div>
      {loading
        ? <div className="skeleton h-56 rounded-lg" aria-hidden="true" />
        : children}
    </motion.div>
  )
}

const PieLegend = ({ payload }) => (
  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 justify-center">
    {(payload || []).map((entry, i) => (
      <div key={i} className="flex items-center gap-1.5">
        <span
          className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
          style={{ background: entry.color }}
        />
        <span className="text-xs text-neutral-600 max-w-[90px] truncate">{entry.value}</span>
      </div>
    ))}
  </div>
)

export default function AnalyticsPage() {
  const { products, loading, error, refetch } = useProductContext()

  const stats = useMemo(() => {
    if (!products.length) return null
    return {
      total:      products.length,
      avgRating:  getAverageRating(products),
      invValue:   getTotalInventoryValue(products),
      catCount:   new Set(products.map((p) => p.category)).size,
      outOfStock: products.filter((p) => p.stock === 0).length,
    }
  }, [products])

  const categoryData  = useMemo(() => getCategoryDistribution(products).slice(0, 10), [products])
  const priceData     = useMemo(() => getPriceRangeData(products),                    [products])
  const ratingData    = useMemo(() => getRatingDistribution(products),                [products])

  const invByCat = useMemo(() => {
    const map = {}
    products.forEach((p) => {
      const name = slugToTitle(p.category)
      map[name] = (map[name] || 0) + p.price * p.stock
    })
    return Object.entries(map)
      .map(([name, value]) => ({ name, value: Math.round(value) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8)
  }, [products])

  const brandData = useMemo(() => {
    const map = {}
    products.forEach((p) => {
      if (p.brand) map[p.brand] = (map[p.brand] || 0) + 1
    })
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10)
  }, [products])

  const categorySummary = useMemo(() => {
    const map = {}
    products.forEach((p) => {
      if (!map[p.category]) {
        map[p.category] = { count: 0, priceSum: 0, ratingSum: 0, valueSum: 0 }
      }
      const d = map[p.category]
      d.count++
      d.priceSum  += p.price
      d.ratingSum += p.rating
      d.valueSum  += p.price * p.stock
    })
    return Object.entries(map)
      .map(([cat, d]) => ({
        cat,
        count:    d.count,
        avgPrice: d.priceSum / d.count,
        avgRating:d.ratingSum / d.count,
        value:    d.valueSum,
      }))
      .sort((a, b) => b.count - a.count)
  }, [products])

  if (error) return <ErrorState message={error} onRetry={refetch} />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-neutral-900">Analytics</h2>
        <p className="text-sm text-neutral-500 mt-0.5">
          Insights into your product catalog and inventory.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
          : (
            <>
              <StatCard index={0} label="Total Products"  value={formatNumber(stats?.total    ?? 0)} sub={`${stats?.catCount ?? 0} categories`}   Icon={RiShoppingBagLine}       color="blue"   />
              <StatCard index={1} label="Avg. Rating"     value={(stats?.avgRating ?? 0).toFixed(2)} sub="Across all products"                      Icon={RiStarLine}              color="yellow" />
              <StatCard index={2} label="Inventory Value" value={formatPrice(stats?.invValue  ?? 0)} sub="Total stock value"                        Icon={RiMoneyDollarCircleLine} color="green"  />
              <StatCard index={3} label="Categories"      value={formatNumber(stats?.catCount ?? 0)} sub={`${stats?.outOfStock ?? 0} out of stock`} Icon={RiPieChartLine}          color="cyan"   />
            </>
          )}
      </div>

      {/* Row 1 – category + price range */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ChartCard
          title="Products by Category"
          subtitle="Distribution across the top 10 categories"
          loading={loading}
        >
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={categoryData} margin={{ top: 0, right: 0, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10, fill: '#71717a' }}
                tickLine={false} axisLine={false}
                angle={-30} textAnchor="end" height={58} interval={0}
              />
              <YAxis tick={{ fontSize: 10, fill: '#71717a' }} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: '#f4f4f5' }} />
              <Bar dataKey="value" name="Products" radius={[4, 4, 0, 0]}>
                {categoryData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Price Range Distribution"
          subtitle="How products are distributed by price bracket"
          loading={loading}
        >
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={priceData} margin={{ top: 0, right: 0, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#71717a' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#71717a' }} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: '#f4f4f5' }} />
              <Bar dataKey="value" name="Products" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 2 – pie + rating distribution */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ChartCard
          title="Category Share"
          subtitle="Proportion of top 8 categories"
          loading={loading}
        >
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={categoryData.slice(0, 8)}
                cx="50%" cy="44%"
                innerRadius={60} outerRadius={100}
                paddingAngle={2}
                dataKey="value"
                nameKey="name"
              >
                {categoryData.slice(0, 8).map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend content={<PieLegend />} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Rating Distribution"
          subtitle="How customers rate the products"
          loading={loading}
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={ratingData} margin={{ top: 0, right: 0, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#71717a' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#71717a' }} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: '#f4f4f5' }} />
              <Bar dataKey="value" name="Products" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Inventory value by category */}
      <ChartCard
        title="Inventory Value by Category"
        subtitle="Total value (price × stock) per category"
        loading={loading}
      >
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={invByCat} margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 10, fill: '#71717a' }}
              tickLine={false} axisLine={false}
              angle={-20} textAnchor="end" height={48} interval={0}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#71717a' }}
              tickLine={false} axisLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              cursor={{ fill: '#f4f4f5' }}
              formatter={(v) => [formatPrice(v), 'Value']}
            />
            <Bar dataKey="value" name="Inventory Value" fill="#22c55e" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Brand chart */}
      {brandData.length > 0 && (
        <ChartCard
          title="Products by Brand"
          subtitle="Top 10 brands by product count"
          loading={loading}
        >
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={brandData}
              layout="vertical"
              margin={{ top: 0, right: 30, left: 60, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: '#71717a' }} tickLine={false} axisLine={false} allowDecimals={false} />
              <YAxis
                type="category" dataKey="name"
                tick={{ fontSize: 10, fill: '#71717a' }}
                tickLine={false} axisLine={false} width={60}
              />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: '#f4f4f5' }} />
              <Bar dataKey="value" name="Products" radius={[0, 4, 4, 0]}>
                {brandData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {/* Summary table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-100">
          <h3 className="text-sm font-semibold text-neutral-900">Category Summary</h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            Aggregated metrics per product category
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full" aria-label="Category summary">
            <thead>
              <tr className="border-b border-neutral-100 bg-neutral-50/50">
                {['Category', 'Products', 'Avg. Price', 'Avg. Rating', 'Total Value'].map((h) => (
                  <th
                    key={h}
                    scope="col"
                    className="px-5 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} className="border-b border-neutral-50">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <td key={j} className="px-5 py-3">
                          <div className="skeleton h-4 rounded w-20" aria-hidden="true" />
                        </td>
                      ))}
                    </tr>
                  ))
                : categorySummary.map((row) => (
                    <tr
                      key={row.cat}
                      className="border-b border-neutral-50 hover:bg-neutral-50 transition-colors"
                    >
                      <td className="px-5 py-3">
                        <span className="badge badge-gray">{slugToTitle(row.cat)}</span>
                      </td>
                      <td className="px-5 py-3 text-sm text-neutral-700">{row.count}</td>
                      <td className="px-5 py-3 text-sm font-medium text-neutral-900">
                        {formatPrice(row.avgPrice)}
                      </td>
                      <td className="px-5 py-3 text-sm text-neutral-700">
                        {row.avgRating.toFixed(2)}
                      </td>
                      <td className="px-5 py-3 text-sm font-semibold text-neutral-900">
                        {formatPrice(row.value)}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
