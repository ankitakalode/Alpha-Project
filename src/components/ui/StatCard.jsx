import { memo } from 'react'
import { motion } from 'framer-motion'

const COLOR_MAP = {
  blue:   'bg-primary-50 text-primary-600',
  green:  'bg-success-50 text-success-600',
  yellow: 'bg-warning-50 text-warning-600',
  red:    'bg-error-50 text-error-600',
  cyan:   'bg-accent-50 text-accent-600',
}

function StatCard({ label, value, sub, Icon, color = 'blue', index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0  }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      className="card p-5 hover:shadow-card transition-shadow duration-200"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">
            {label}
          </p>
          <p className="text-2xl font-bold text-neutral-900 truncate">{value}</p>
          {sub && <p className="text-xs text-neutral-500 mt-1.5">{sub}</p>}
        </div>
        {Icon && (
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${COLOR_MAP[color] ?? COLOR_MAP.blue}`}
            aria-hidden="true"
          >
            <Icon size={20} />
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default memo(StatCard)
