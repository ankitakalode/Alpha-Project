import { memo } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RiCloseLine,
  RiCheckLine,
  RiErrorWarningLine,
  RiInformationLine,
  RiAlertLine,
} from 'react-icons/ri'
import { useToast } from '../../context/ToastContext'

const CONFIG = {
  success: {
    Icon:       RiCheckLine,
    container:  'bg-success-50 border-success-200 text-success-800',
    icon:       'text-success-600',
  },
  error: {
    Icon:       RiErrorWarningLine,
    container:  'bg-error-50 border-error-200 text-error-800',
    icon:       'text-error-600',
  },
  warning: {
    Icon:       RiAlertLine,
    container:  'bg-warning-50 border-warning-200 text-warning-800',
    icon:       'text-warning-600',
  },
  info: {
    Icon:       RiInformationLine,
    container:  'bg-primary-50 border-primary-200 text-primary-800',
    icon:       'text-primary-600',
  },
}

const Toast = memo(function Toast({ id, message, type }) {
  const { dismiss } = useToast()
  const cfg = CONFIG[type] ?? CONFIG.info

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 40, scale: 0.94 }}
      animate={{ opacity: 1, x: 0,  scale: 1    }}
      exit={{   opacity: 0, x: 40,  scale: 0.94 }}
      transition={{ duration: 0.2 }}
      className={`flex items-start gap-3 px-4 py-3 rounded-xl border shadow-elevated w-72 max-w-full ${cfg.container}`}
      role="alert"
      aria-live="polite"
    >
      <cfg.Icon
        size={16}
        className={`flex-shrink-0 mt-0.5 ${cfg.icon}`}
        aria-hidden="true"
      />
      <p className="flex-1 text-sm font-medium leading-snug">{message}</p>
      <button
        onClick={() => dismiss(id)}
        className="flex-shrink-0 opacity-60 hover:opacity-100 transition-opacity p-0.5 rounded"
        aria-label="Dismiss notification"
      >
        <RiCloseLine size={14} />
      </button>
    </motion.div>
  )
})

function ToastContainer() {
  const { toasts } = useToast()

  return createPortal(
    <div
      className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none"
      aria-label="Notifications"
      aria-atomic="false"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <Toast {...t} />
          </div>
        ))}
      </AnimatePresence>
    </div>,
    document.body
  )
}

export default memo(ToastContainer)
