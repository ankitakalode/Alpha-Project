// ── Formatting ──────────────────────────────────────────────────────────────

export function formatPrice(price) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(price)
}

export function formatNumber(num) {
  return new Intl.NumberFormat('en-US').format(num)
}

export function capitalize(str) {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export function truncate(str, max = 50) {
  if (!str || str.length <= max) return str
  return str.slice(0, max) + '…'
}

/** "smartphone-accessories" → "Smartphone Accessories" */
export function slugToTitle(slug) {
  return slug
    .split('-')
    .map(capitalize)
    .join(' ')
}

// ── Product helpers ──────────────────────────────────────────────────────────

export function getRatingColor(rating) {
  if (rating >= 4.5) return 'text-success-600'
  if (rating >= 3.5) return 'text-warning-600'
  return 'text-error-600'
}

export function getStockStatus(stock) {
  if (stock === 0)  return { label: 'Out of Stock', color: 'badge-red' }
  if (stock <= 10)  return { label: 'Low Stock',    color: 'badge-yellow' }
  return              { label: 'In Stock',     color: 'badge-green' }
}

export function getUniqueCategories(products) {
  return [...new Set(products.map((p) => p.category))].sort()
}

// ── Analytics helpers ────────────────────────────────────────────────────────

export function getCategoryDistribution(products) {
  const dist = {}
  products.forEach((p) => {
    dist[p.category] = (dist[p.category] || 0) + 1
  })
  return Object.entries(dist)
    .map(([name, value]) => ({ name: slugToTitle(name), value, raw: name }))
    .sort((a, b) => b.value - a.value)
}

export function getTotalInventoryValue(products) {
  return products.reduce((sum, p) => sum + p.price * p.stock, 0)
}

export function getAverageRating(products) {
  if (!products.length) return 0
  return products.reduce((sum, p) => sum + p.rating, 0) / products.length
}

export function getPriceRangeData(products) {
  const ranges = [
    { name: '$0–25',   min: 0,   max: 25  },
    { name: '$25–50',  min: 25,  max: 50  },
    { name: '$50–100', min: 50,  max: 100 },
    { name: '$100–200',min: 100, max: 200 },
    { name: '$200+',   min: 200, max: Infinity },
  ]
  const result = ranges.map((r) => ({ ...r, value: 0 }))
  products.forEach((p) => {
    const bucket = result.find((r) => p.price >= r.min && p.price < r.max)
    if (bucket) bucket.value++
  })
  return result
}

export function getRatingDistribution(products) {
  const buckets = [
    { name: '1★', range: [1, 2], value: 0 },
    { name: '2★', range: [2, 3], value: 0 },
    { name: '3★', range: [3, 4], value: 0 },
    { name: '4★', range: [4, 5], value: 0 },
    { name: '5★', range: [5, 6], value: 0 },
  ]
  products.forEach((p) => {
    const b = buckets.find((bk) => p.rating >= bk.range[0] && p.rating < bk.range[1])
    if (b) b.value++
  })
  return buckets
}
