import { memo } from 'react'
import { motion } from 'framer-motion'
import {
  RiErrorWarningLine,
  RiWifiOffLine,
  RiRefreshLine,
} from 'react-icons/ri'
import { MdOutlineSearchOff, MdOutlineInventory2 } from 'react-icons/md'

export const ErrorState = memo(function ErrorState({ message, onRetry }) {
  const isNetwork =
    typeof message === 'string' &&
    (message.toLowerCase().includes('network') || message.toLowerCase().includes('internet'))

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-20 text-center px-6"
      role="alert"
    >
      <div className="w-12 h-12 bg-error-100 rounded-xl flex items-center justify-center mb-4">
        {isNetwork
          ? <RiWifiOffLine size={24} className="text-error-600" aria-hidden="true" />
          : <RiErrorWarningLine size={24} className="text-error-600" aria-hidden="true" />}
      </div>
      <h2 className="text-base font-semibold text-neutral-900 mb-1">
        {isNetwork ? 'No Internet Connection' : 'Something went wrong'}
      </h2>
      <p className="text-sm text-neutral-500 max-w-sm mb-4">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary gap-1.5">
          <RiRefreshLine size={14} aria-hidden="true" />
          Try again
        </button>
      )}
    </motion.div>
  )
})

export const EmptyState = memo(function EmptyState({
  title = 'No items found',
  description,
  action,
  Icon = MdOutlineInventory2,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-20 text-center px-6"
    >
      <div className="w-12 h-12 bg-neutral-100 rounded-xl flex items-center justify-center mb-4">
        <Icon size={24} className="text-neutral-400" aria-hidden="true" />
      </div>
      <h2 className="text-base font-semibold text-neutral-900 mb-1">{title}</h2>
      {description && <p className="text-sm text-neutral-500 max-w-sm mb-4">{description}</p>}
      {action}
    </motion.div>
  )
})

export const SearchEmptyState = memo(function SearchEmptyState({ query, onClear }) {
  return (
    <EmptyState
      Icon={MdOutlineSearchOff}
      title="No products found"
      description={`No results for "${query}". Try adjusting your search or filters.`}
      action={
        onClear && (
          <button onClick={onClear} className="btn-secondary">
            Clear filters
          </button>
        )
      }
    />
  )
})
