import { memo, useState, useRef, useEffect, useCallback } from 'react'
import { RiArrowDownSLine, RiCheckLine, RiFilterLine } from 'react-icons/ri'
import { motion, AnimatePresence } from 'framer-motion'
import { slugToTitle } from '../../utils/helpers'

function CategoryFilter({ categories, selected, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  // Close on outside click
  useEffect(() => {
    function onPointerDown(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [])

  // Close on Escape
  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const toggle = useCallback(
    (cat) =>
      onChange(
        selected.includes(cat)
          ? selected.filter((c) => c !== cat)
          : [...selected, cat]
      ),
    [selected, onChange]
  )

  const clearAll  = useCallback(() => onChange([]), [onChange])
  const selectAll = useCallback(() => onChange([...categories]), [categories, onChange])

  const label =
    selected.length === 0
      ? 'All Categories'
      : selected.length === 1
      ? slugToTitle(selected[0])
      : `${selected.length} selected`

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className={`btn-secondary gap-2 ${
          selected.length > 0
            ? 'border-primary-400 text-primary-700 bg-primary-50 hover:bg-primary-50'
            : ''
        }`}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Filter by category"
      >
        <RiFilterLine size={14} aria-hidden="true" />
        <span className="max-w-[120px] truncate">{label}</span>
        <RiArrowDownSLine
          size={13}
          className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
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
            className="absolute left-0 top-full mt-1.5 w-56 bg-white rounded-xl border border-neutral-200 shadow-modal z-50 overflow-hidden"
            role="listbox"
            aria-label="Category options"
            aria-multiselectable="true"
          >
            {/* Quick-actions bar */}
            <div className="flex items-center gap-2 px-3 py-2 border-b border-neutral-100">
              <button
                type="button"
                onClick={selectAll}
                className="text-xs text-primary-600 hover:text-primary-700 font-medium"
              >
                All
              </button>
              <span className="text-neutral-300">·</span>
              <button
                type="button"
                onClick={clearAll}
                className="text-xs text-neutral-500 hover:text-neutral-700 font-medium"
              >
                Clear
              </button>
              {selected.length > 0 && (
                <span className="ml-auto badge badge-blue">{selected.length}</span>
              )}
            </div>

            {/* Category list */}
            <ul className="max-h-60 overflow-y-auto py-1" role="presentation">
              {categories.map((cat) => {
                const checked = selected.includes(cat)
                return (
                  <li key={cat} role="option" aria-selected={checked}>
                    <button
                      type="button"
                      onClick={() => toggle(cat)}
                      className={`flex items-center gap-2.5 w-full px-3 py-2 text-sm text-left transition-colors ${
                        checked
                          ? 'text-primary-700 bg-primary-50'
                          : 'text-neutral-700 hover:bg-neutral-50'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${
                          checked
                            ? 'bg-primary-600 border-primary-600'
                            : 'border-neutral-300 bg-white'
                        }`}
                      >
                        {checked && (
                          <RiCheckLine size={10} className="text-white" aria-hidden="true" />
                        )}
                      </span>
                      <span className="truncate">{slugToTitle(cat)}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default memo(CategoryFilter)
