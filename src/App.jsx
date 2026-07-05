import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider }    from './context/AuthContext'
import { ToastProvider }   from './context/ToastContext'
import { ProductProvider } from './context/ProductContext'
import { ProtectedRoute, PublicRoute } from './components/routing/ProtectedRoute'
import ToastContainer from './components/ui/ToastContainer'
import { PageLoader }     from './components/ui/Loaders'

const LoginPage         = lazy(() => import('./pages/LoginPage'))
const DashboardPage     = lazy(() => import('./pages/DashboardPage'))
const ProductsPage      = lazy(() => import('./pages/ProductsPage'))
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'))
const AnalyticsPage     = lazy(() => import('./pages/AnalyticsPage'))

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public */}
        <Route
          path="/login"
          element={<PublicRoute><LoginPage /></PublicRoute>}
        />

        {/* Admin-only */}
        <Route
          path="/dashboard"
          element={<ProtectedRoute adminOnly><DashboardPage /></ProtectedRoute>}
        />
        <Route
          path="/analytics"
          element={<ProtectedRoute adminOnly><AnalyticsPage /></ProtectedRoute>}
        />

        {/* Any authenticated user */}
        <Route
          path="/products"
          element={<ProtectedRoute><ProductsPage /></ProtectedRoute>}
        />
        <Route
          path="/products/:id"
          element={<ProtectedRoute><ProductDetailPage /></ProtectedRoute>}
        />

        {/* Catch-all */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <ProductProvider>
            <AppRoutes />
            <ToastContainer />
          </ProductProvider>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
