import { memo, useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { HiOutlineMenuAlt2 } from 'react-icons/hi'
import { RiLogoutBoxLine, RiUserLine, RiArrowDownSLine } from 'react-icons/ri'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/products':  'Products',
  '/analytics': 'Analytics',
}

function Navbar({ onMenuClick, mobileOpen = false }) {
  const { user, logout, isAdmin } = useAuth()
  const { toast } = useToast()
  const navigate  = useNavigate()
  const location  = useLocation()
  const [open, setOpen] = useState(false)
  const menuRef   = useRef(null)

  const pageTitle =
    PAGE_TITLES[location.pathname] ??
    (location.pathname.startsWith('/products/') ? 'Product Detail' : 'Alpha Dashboard')

  function handleLogout() {
    logout()
    toast.success('Signed out successfully.')
    navigate('/login')
  }

  // Close dropdown on outside click
  useEffect(() => {
    function onPointerDown(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [])

  // Close dropdown on Escape
  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <header className="h-14 bg-white border-b border-neutral-100 flex items-center px-4 gap-3 flex-shrink-0 sticky top-0 z-30">
      {/* Mobile hamburger */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
        aria-label="Open navigation menu"
        aria-expanded={mobileOpen}
      >
        <HiOutlineMenuAlt2 size={20} aria-hidden="true" />
      </button>

      {/* Page title */}
      <h1 className="flex-1 text-base font-semibold text-neutral-900 truncate">
        {pageTitle}
      </h1>

      {/* Right section */}
      <div className="flex items-center gap-2" ref={menuRef}>
        {/* Role badge */}
        <span
          className={`hidden sm:inline-flex badge text-xs font-medium ${
            isAdmin ? 'badge-blue' : 'badge-gray'
          }`}
        >
          {isAdmin ? 'Admin' : 'User'}
        </span>

        {/* Profile dropdown */}
        <div className="relative">
          <button
            onClick={() => setOpen((p) => !p)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-neutral-100 transition-colors"
            aria-haspopup="menu"
            aria-expanded={open}
            aria-label="Account menu"
          >
            <div
              className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0"
              aria-hidden="true"
            >
              <span className="text-xs font-bold text-primary-700">
                {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
              </span>
            </div>
            <span className="hidden sm:block text-sm font-medium text-neutral-700 max-w-[100px] truncate">
              {user?.name}
            </span>
            <RiArrowDownSLine
              size={14}
              className={`text-neutral-400 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0,  scale: 1    }}
                exit={{   opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.13 }}
                className="absolute right-0 top-full mt-1.5 w-56 bg-white rounded-xl border border-neutral-200 shadow-modal z-50 overflow-hidden"
                role="menu"
                aria-label="Account options"
              >
                {/* User info */}
                <div className="px-4 py-3 border-b border-neutral-100">
                  <p className="text-sm font-semibold text-neutral-900 truncate">{user?.name}</p>
                  <p className="text-xs text-neutral-500 truncate">{user?.email}</p>
                </div>

                {/* Title row */}
                <div className="p-1.5">
                  <div className="flex items-center gap-2 px-3 py-2 text-sm text-neutral-500 select-none">
                    <RiUserLine size={14} aria-hidden="true" />
                    <span>{user?.title}</span>
                  </div>
                </div>

                {/* Sign out */}
                <div className="border-t border-neutral-100 p-1.5">
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-error-600 rounded-lg hover:bg-error-50 transition-colors"
                    role="menuitem"
                  >
                    <RiLogoutBoxLine size={14} aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}

export default memo(Navbar)
