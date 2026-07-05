import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import DashboardLayout from '../layout/DashboardLayout'

/**
 * Redirects to /login if the user is not authenticated.
 * Redirects to /products if `adminOnly` is set but the user is not admin.
 */
export function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin } = useAuth()

  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (adminOnly && !isAdmin) return <Navigate to="/products" replace />

  return <DashboardLayout>{children}</DashboardLayout>
}

/**
 * Redirects already-authenticated users away from public pages.
 */
export function PublicRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth()

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/dashboard' : '/products'} replace />
  }

  return children
}
