import { useState, memo } from 'react'
import Sidebar from './Sidebar'
import Navbar  from './Navbar'

function DashboardLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden bg-neutral-50">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar onMenuClick={() => setMobileOpen(true)} mobileOpen={mobileOpen} />

        <main className="flex-1 overflow-auto">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

export default memo(DashboardLayout)
