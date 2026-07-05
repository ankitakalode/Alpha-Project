import {
  createContext, useContext, useState,
  useCallback, useEffect, useMemo,
} from 'react'
import { fetchAllProducts } from '../services/api'
import { getHiddenProducts, setHiddenProducts } from '../utils/storage'

const ProductContext = createContext(null)

export function ProductProvider({ children }) {
  const [products, setProducts]   = useState([])
  const [loading,  setLoading]    = useState(true)
  const [error,    setError]      = useState(null)
  const [hiddenIds, setHiddenIds] = useState(() => getHiddenProducts())

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchAllProducts()
      setProducts(data.products ?? [])
    } catch (err) {
      setError(err.message || 'Failed to load products.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadProducts() }, [loadProducts])

  /** Toggle a product's hidden state; persists to localStorage */
  const toggleHide = useCallback((id) => {
    const numId = Number(id)
    setHiddenIds((prev) => {
      const next = prev.includes(numId)
        ? prev.filter((h) => h !== numId)
        : [...prev, numId]
      setHiddenProducts(next)
      return next
    })
  }, [])

  const isHidden = useCallback(
    (id) => hiddenIds.includes(Number(id)),
    [hiddenIds]
  )

  /** Products visible to non-admin users */
  const visibleProducts = useMemo(
    () => products.filter((p) => !hiddenIds.includes(p.id)),
    [products, hiddenIds]
  )

  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category))].sort(),
    [products]
  )

  const value = useMemo(
    () => ({
      products,
      visibleProducts,
      loading,
      error,
      hiddenIds,
      toggleHide,
      isHidden,
      categories,
      refetch: loadProducts,
    }),
    [products, visibleProducts, loading, error, hiddenIds,
     toggleHide, isHidden, categories, loadProducts]
  )

  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>
}

export function useProductContext() {
  const ctx = useContext(ProductContext)
  if (!ctx) throw new Error('useProductContext must be used within <ProductProvider>')
  return ctx
}
