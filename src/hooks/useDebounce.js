import { useState, useEffect, useRef, useCallback } from 'react'

/**
 * Returns [immediate, debounced, setter].
 * - `immediate` updates synchronously for the controlled input value.
 * - `debounced` lags by `delay` ms for expensive derived work.
 *
 * When `initial` changes (e.g. URL-driven reset), both values are snapped
 * back to the new initial — the debounce timer is cancelled.
 */
export function useDebouncedValue(initial, delay = 400) {
  const [value,     setValue]     = useState(initial)
  const [debounced, setDebounced] = useState(initial)
  const timer       = useRef(null)
  const prevInitial = useRef(initial)

  // Snap both values whenever the external source resets (e.g. URL clear)
  useEffect(() => {
    if (initial !== prevInitial.current) {
      prevInitial.current = initial
      setValue(initial)
      if (timer.current) clearTimeout(timer.current)
      setDebounced(initial)
    }
  }, [initial])

  const set = useCallback(
    (next) => {
      setValue(next)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setDebounced(next), delay)
    },
    [delay]
  )

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  return [value, debounced, set]
}
