import { memo, useState, useRef, useEffect, useCallback } from 'react'
import { RiSettings4Line, RiCheckLine, RiDraggable } from 'react-icons/ri'
import { motion, AnimatePresence } from 'framer-motion'

function ColumnCustomizer({ columns, onToggle, onReorder }) {
  const [open,     setOpen]     = useState(false)
  const [dragging, setDragging] = useState(null)
  const [dragOver, setDragOver] = useState(null)
  const ref = useRef(null)

  useEffect(() => {
    function onPointerDown(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [])

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const handleDragStart = useCallback((e, id) => {
    setDragging(id)
    e.dataTransfer.effectAllowed = 'move'
  }, [])

  const handleDragOver = useCallback((e, id) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOver(id)
  }, [])

  const handleDrop = useCallback(
    (e, toId) => {
      e.preventDefault()
      if (dragging && dragging !== toId) onReorder(dragging, toId)
      setDragging(null)
      setDragOver(null)
    },
    [dragging, onReorder]
  )

  const handleDragEnd = useCallback(() => {
    setDragging(null)
    setDragOver(null)
  }, [])

  // Only show non-actions columns in the customizer
  const configurable = columns.filter((c) => c.id !== 'actions')

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="btn-secondary gap-2"
        aria-expanded={open}
        aria-haspopup="dialog"
        title="Customize table columns"
      >
        <RiSettings4Line size={14} aria-hidden="true" />
        <span className="hidden sm:inline">Columns</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0,  scale: 1    }}
            exit={{   opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.13 }}
            className="absolute right-0 top-full mt-1.5 w-56 bg-white rounded-xl border border-neutral-200 shadow-modal z-40 overflow-hidden"
            role="dialog"
            aria-label="Column customizer"
          >
            <div className="px-3 py-2.5 border-b border-neutral-100">
              <p className="text-xs font-semibold text-neutral-700 uppercase tracking-wider">
                Show / Hide Columns
              </p>
              <p className="text-xs text-neutral-400 mt-0.5">Drag rows to reorder</p>
            </div>

            <ul className="py-1.5 max-h-72 overflow-y-auto">
              {configurable.map((col) => (
                <li
                  key={col.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, col.id)}
                  onDragOver={(e)  => handleDragOver(e,  col.id)}
                  onDrop={(e)      => handleDrop(e,      col.id)}
                  onDragEnd={handleDragEnd}
                  className={`flex items-center gap-2 px-3 py-2 select-none transition-colors cursor-pointer ${
                    dragOver === col.id
                      ? 'bg-primary-50'
                      : dragging === col.id
                      ? 'opacity-40 bg-neutral-50'
                      : 'hover:bg-neutral-50'
                  }`}
                  onClick={() => onToggle(col.id)}
                  role="checkbox"
                  aria-checked={col.visible}
                  aria-label={col.label}
                >
                  <RiDraggable
                    size={14}
                    className="text-neutral-300 flex-shrink-0 cursor-grab active:cursor-grabbing"
                    aria-hidden="true"
                  />
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${
                      col.visible
                        ? 'bg-primary-600 border-primary-600'
                        : 'border-neutral-300 bg-white'
                    }`}
                  >
                    {col.visible && (
                      <RiCheckLine size={10} className="text-white" aria-hidden="true" />
                    )}
                  </span>
                  <span className="text-sm text-neutral-700 flex-1">{col.label}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default memo(ColumnCustomizer)
