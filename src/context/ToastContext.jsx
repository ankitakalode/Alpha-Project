import { createContext, useContext, useState, useCallback, useMemo } from 'react'
import { TOAST_DURATION } from '../constants'

const ToastContext = createContext(null)

let _id = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const addToast = useCallback(
    (message, type = 'info', duration = TOAST_DURATION) => {
      const id = ++_id
      setToasts((prev) => [...prev.slice(-4), { id, message, type }]) // keep max 5
      if (duration > 0) setTimeout(() => dismiss(id), duration)
      return id
    },
    [dismiss]
  )

  const toast = useMemo(
    () => ({
      success: (msg, dur) => addToast(msg, 'success', dur),
      error:   (msg, dur) => addToast(msg, 'error',   dur),
      info:    (msg, dur) => addToast(msg, 'info',    dur),
      warning: (msg, dur) => addToast(msg, 'warning', dur),
    }),
    [addToast]
  )

  const value = useMemo(
    () => ({ toasts, dismiss, toast }),
    [toasts, dismiss, toast]
  )

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within <ToastProvider>')
  return ctx
}
