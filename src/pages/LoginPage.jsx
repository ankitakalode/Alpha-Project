import { useState, useCallback } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { RiEyeLine, RiEyeOffLine, RiMailLine, RiLockPasswordLine } from 'react-icons/ri'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const DEMO = [
  { role: 'Admin', email: 'admin@alpha.com', password: 'admin123' },
  { role: 'User',  email: 'user@alpha.com',  password: 'user123'  },
]

function LogoMark() {
  return (
    <svg viewBox="0 0 32 32" fill="none" className="w-6 h-6" aria-hidden="true">
      <path
        d="M8 24L16 8L24 24"
        stroke="white" strokeWidth="2.5"
        strokeLinecap="round" strokeLinejoin="round"
      />
      <path d="M11 19H21" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export default function LoginPage() {
  const { login, isAuthenticated, isAdmin } = useAuth()
  const { toast } = useToast()
  const navigate  = useNavigate()

  const [form, setForm]                 = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading]           = useState(false)
  const [errors, setErrors]             = useState({})

  // Already logged in → redirect
  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/dashboard' : '/products'} replace />
  }

  function validate() {
    const e = {}
    if (!form.email.trim())
      e.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = 'Enter a valid email address.'
    if (!form.password)
      e.password = 'Password is required.'
    return e
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setLoading(true)
    // Simulated async auth
    await new Promise((r) => setTimeout(r, 400))
    const result = login(form.email, form.password)
    setLoading(false)
    if (result.success) {
      toast.success(`Welcome back, ${result.user.name}!`)
      navigate(result.user.role === 'admin' ? '/dashboard' : '/products', { replace: true })
    } else {
      setErrors({ general: result.error })
    }
  }

  function fillDemo(cred) {
    setForm({ email: cred.email, password: cred.password })
    setErrors({})
  }

  function handleChange(field) {
    return (e) => {
      setForm((p) => ({ ...p, [field]: e.target.value }))
      if (errors[field]) setErrors((p) => ({ ...p, [field]: undefined }))
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-neutral-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0  }}
          transition={{ duration: 0.35 }}
          className="bg-white rounded-2xl border border-neutral-200 shadow-modal overflow-hidden"
        >
          {/* ── Header ── */}
          <div className="px-8 pt-8 pb-6 border-b border-neutral-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <LogoMark />
              </div>
              <div>
                <p className="text-base font-semibold text-neutral-900 leading-tight">
                  Alpha Dashboard
                </p>
                <p className="text-xs text-neutral-500">Product Management Platform</p>
              </div>
            </div>
            <h1 className="text-2xl font-bold text-neutral-900">Sign in</h1>
            <p className="text-sm text-neutral-500 mt-1">
              Enter your credentials to continue
            </p>
          </div>

          {/* ── Form ── */}
          <form onSubmit={handleSubmit} className="px-8 py-6 space-y-4" noValidate>
            {errors.general && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="px-4 py-3 bg-error-50 border border-error-200 rounded-lg text-sm text-error-700"
                role="alert"
              >
                {errors.general}
              </motion.div>
            )}

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <RiMailLine
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange('email')}
                  placeholder="you@example.com"
                  className={`input-field pl-9 ${errors.email ? 'border-error-400 ring-1 ring-error-400 focus:ring-error-500 focus:border-error-500' : ''}`}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-err' : undefined}
                />
              </div>
              {errors.email && (
                <p id="email-err" className="mt-1 text-xs text-error-600" role="alert">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-neutral-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <RiLockPasswordLine
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={handleChange('password')}
                  placeholder="Enter your password"
                  className={`input-field pl-9 pr-10 ${errors.password ? 'border-error-400 ring-1 ring-error-400 focus:ring-error-500 focus:border-error-500' : ''}`}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? 'password-err' : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword
                    ? <RiEyeOffLine size={15} aria-hidden="true" />
                    : <RiEyeLine    size={15} aria-hidden="true" />}
                </button>
              </div>
              {errors.password && (
                <p id="password-err" className="mt-1 text-xs text-error-600" role="alert">
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="btn-primary w-full py-2.5"
              disabled={loading}
              aria-busy={loading}
            >
              {loading
                ? (
                  <span className="flex items-center justify-center gap-2">
                    <span
                      className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
                      aria-hidden="true"
                    />
                    Signing in…
                  </span>
                )
                : 'Sign in'}
            </button>
          </form>

          {/* ── Demo accounts ── */}
          <div className="px-8 pb-8">
            <p className="text-xs text-neutral-400 mb-2 font-medium uppercase tracking-wide">
              Demo accounts
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO.map((cred) => (
                <button
                  key={cred.role}
                  type="button"
                  onClick={() => fillDemo(cred)}
                  className="px-3 py-2.5 bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 rounded-xl text-left transition-colors group"
                  aria-label={`Fill ${cred.role} credentials`}
                >
                  <span className="block text-xs font-bold text-neutral-900 group-hover:text-primary-700 transition-colors">
                    {cred.role}
                  </span>
                  <span className="block text-xs text-neutral-500 truncate mt-0.5">
                    {cred.email}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        <p className="text-center text-xs text-neutral-400 mt-4">
          Alpha Dashboard © {new Date().getFullYear()}
        </p>
      </div>
    </div>
  )
}
