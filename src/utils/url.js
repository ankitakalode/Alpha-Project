/** Read a single string param; returns '' if missing */
export function getParam(searchParams, key, fallback = '') {
  return searchParams.get(key) ?? fallback
}

/** Parse comma-separated category list */
export function parseCategories(value) {
  if (!value) return []
  return value.split(',').map((c) => c.trim()).filter(Boolean)
}

/** Parse page number; defaults to 1 on invalid input */
export function parsePage(value) {
  const n = parseInt(value, 10)
  return Number.isFinite(n) && n >= 1 ? n : 1
}

/** Parse page-size; defaults to provided fallback on invalid input */
export function parsePageSize(value, fallback = 20) {
  const n = parseInt(value, 10)
  return Number.isFinite(n) && n >= 1 ? n : fallback
}
