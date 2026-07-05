// --------------- Auth / Roles ---------------
export const USERS = [
  {
    id: 1,
    email: 'admin@alpha.com',
    password: 'admin123',
    name: 'Alex Morgan',
    role: 'admin',
    title: 'Product Manager',
  },
  {
    id: 2,
    email: 'user@alpha.com',
    password: 'user123',
    name: 'Jordan Lee',
    role: 'user',
    title: 'Viewer',
  },
]

export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
}

// --------------- Storage ---------------
export const STORAGE_KEYS = {
  AUTH_USER: 'alpha_auth_user',
  HIDDEN_PRODUCTS: 'alpha_hidden_products',
}

// --------------- API ---------------
export const API_BASE_URL = 'https://dummyjson.com'

// --------------- Products / Table ---------------
export const PRODUCTS_PER_PAGE_OPTIONS = [10, 20, 30, 50]
export const DEFAULT_PAGE_SIZE = 20

export const SORT_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'title_asc', label: 'Name (A–Z)' },
  { value: 'title_desc', label: 'Name (Z–A)' },
  { value: 'price_asc', label: 'Price (Low → High)' },
  { value: 'price_desc', label: 'Price (High → Low)' },
  { value: 'rating_asc', label: 'Rating (Low → High)' },
  { value: 'rating_desc', label: 'Rating (High → Low)' },
]

export const TABLE_COLUMNS = [
  { id: 'image',    label: 'Image',    sortable: false },
  { id: 'title',    label: 'Name',     sortable: true  },
  { id: 'category', label: 'Category', sortable: true  },
  { id: 'price',    label: 'Price',    sortable: true  },
  { id: 'rating',   label: 'Rating',   sortable: true  },
  { id: 'stock',    label: 'Stock',    sortable: true  },
  { id: 'brand',    label: 'Brand',    sortable: false },
  { id: 'actions',  label: 'Actions',  sortable: false },
]

// --------------- Charts ---------------
export const CHART_COLORS = [
  '#2563eb', '#0ea5e9', '#22c55e', '#f59e0b',
  '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6',
  '#f97316', '#6366f1',
]

// --------------- Toast ---------------
export const TOAST_DURATION = 4000
