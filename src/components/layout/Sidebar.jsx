import { memo } from 'react'
import { NavLink } from 'react-router-dom'
import { RiCloseLine } from 'react-icons/ri'
import { TbLayoutDashboard } from 'react-icons/tb'
import { MdOutlineAnalytics } from 'react-icons/md'
import { HiOutlineShoppingCart } from 'react-icons/hi'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'

const NAV_ITEMS = [
  { to: '/dashboard', Icon: TbLayoutDashboard,   label: 'Dashboard', adminOnly: true  },
  { to: '/products',  Icon: HiOutlineShoppingCart, label: 'Products',  adminOnly: false },
  { to: '/analytics', Icon: MdOutlineAnalytics,   label: 'Analytics', adminOnly: true  },
]

function LogoMark() {
  return (
    <svg viewBox="0 0 32 32" fill="none" className="w-5 h-5" aria-hidden="true">
      <path
        d="M8 24L16 8L24 24"
        stroke="white" strokeWidth="2.5"
        strokeLinecap="round" strokeLinejoin="round"
      />
      <path d="M11 19H21" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

function NavItem({ to, Icon, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 group ${
          isActive
            ? 'bg-primary-600 text-white shadow-sm'
            : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            size={18}
            className={isActive ? 'text-white' : 'text-neutral-400 group-hover:text-neutral-600'}
            aria-hidden="true"
          />
          <span>{label}</span>
        </>
      )}
    </NavLink>
  )
}

const MemoNavItem = memo(NavItem)

function SidebarContent({ onClose, user, isAdmin }) {
  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin)

  return (
    <div className="flex flex-col h-full">
      {/* Logo row */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-neutral-100">
        <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <LogoMark />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-sm font-semibold text-neutral-900 tracking-tight block">
            Alpha Dashboard
          </span>
          <span className="text-xs text-neutral-400 block">v1.0.0</span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-md text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors"
            aria-label="Close navigation"
          >
            <RiCloseLine size={18} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto" aria-label="Main navigation">
        {visibleItems.map((item) => (
          <MemoNavItem key={item.to} to={item.to} Icon={item.Icon} label={item.label} />
        ))}
      </nav>

      {/* User pill */}
      <div className="px-3 pb-4 pt-3 border-t border-neutral-100">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-neutral-50">
          <div
            className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0"
            aria-hidden="true"
          >
            <span className="text-xs font-bold text-primary-700">
              {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-neutral-900 truncate">{user?.name}</p>
            <p className="text-xs text-neutral-500 capitalize truncate">{user?.role}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function Sidebar({ mobileOpen, onClose }) {
  const { user, isAdmin } = useAuth()

  return (
    <>
      {/* ── Desktop ── */}
      <aside className="hidden lg:flex flex-col w-56 bg-white border-r border-neutral-100 flex-shrink-0 h-screen sticky top-0 z-20">
        <SidebarContent user={user} isAdmin={isAdmin} />
      </aside>

      {/* ── Mobile overlay ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/40 z-40 lg:hidden"
              onClick={onClose}
              aria-hidden="true"
            />
            <motion.aside
              key="drawer"
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="fixed left-0 top-0 bottom-0 w-60 bg-white border-r border-neutral-100 z-50 lg:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
            >
              <SidebarContent user={user} isAdmin={isAdmin} onClose={onClose} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

export default memo(Sidebar)
