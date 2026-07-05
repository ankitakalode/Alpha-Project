import { createContext, useContext, useState, useCallback, useMemo } from 'react'
import { USERS, STORAGE_KEYS } from '../constants'
import { getStorageItem, setStorageItem, removeStorageItem } from '../utils/storage'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() =>
    getStorageItem(STORAGE_KEYS.AUTH_USER, null)
  )

  const login = useCallback((email, password) => {
    const found = USERS.find(
      (u) =>
        u.email.toLowerCase() === email.trim().toLowerCase() &&
        u.password === password
    )
    if (!found) {
      return { success: false, error: 'Invalid email or password.' }
    }
    const { password: _pw, ...safe } = found
    setUser(safe)
    setStorageItem(STORAGE_KEYS.AUTH_USER, safe)
    return { success: true, user: safe }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    removeStorageItem(STORAGE_KEYS.AUTH_USER)
  }, [])

  const isAdmin = useMemo(() => user?.role === 'admin', [user])
  const isAuthenticated = useMemo(() => user !== null, [user])

  const value = useMemo(
    () => ({ user, login, logout, isAdmin, isAuthenticated }),
    [user, login, logout, isAdmin, isAuthenticated]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>')
  return ctx
}
