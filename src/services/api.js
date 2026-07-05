import axios from 'axios'
import { API_BASE_URL } from '../constants'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (!error.response) {
      error.message = 'Network error. Please check your internet connection.'
    }
    return Promise.reject(error)
  }
)

/**
 * Fetch up to 150 products from DummyJSON.
 * Returns the full response body { products, total, skip, limit }.
 */
export async function fetchAllProducts() {
  const res = await api.get(
    '/products?limit=150&select=id,title,description,category,price,rating,stock,brand,thumbnail,images'
  )
  return res.data
}

export async function fetchProductById(id) {
  const res = await api.get(`/products/${id}`)
  return res.data
}

export default api
