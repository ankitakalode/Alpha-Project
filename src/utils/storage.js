import { STORAGE_KEYS } from '../constants'

export function getStorageItem(key, defaultValue = null) {
  try {
    const raw = localStorage.getItem(key)
    return raw !== null ? JSON.parse(raw) : defaultValue
  } catch {
    return defaultValue
  }
}

export function setStorageItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // quota exceeded or private-browsing restriction — silently ignore
  }
}

export function removeStorageItem(key) {
  try {
    localStorage.removeItem(key)
  } catch {
    // ignore
  }
}

export function getHiddenProducts() {
  return getStorageItem(STORAGE_KEYS.HIDDEN_PRODUCTS, [])
}

export function setHiddenProducts(ids) {
  setStorageItem(STORAGE_KEYS.HIDDEN_PRODUCTS, ids)
}
