import { useState, useCallback } from 'react'
import { TABLE_COLUMNS } from '../constants'

export function useTableColumns() {
  const [columns, setColumns] = useState(() =>
    TABLE_COLUMNS.map((col) => ({ ...col, visible: true }))
  )

  const toggleColumn = useCallback((id) => {
    if (id === 'actions') return // actions column cannot be hidden
    setColumns((prev) =>
      prev.map((col) => (col.id === id ? { ...col, visible: !col.visible } : col))
    )
  }, [])

  const reorderColumns = useCallback((fromId, toId) => {
    if (fromId === toId) return
    setColumns((prev) => {
      const fromIdx = prev.findIndex((c) => c.id === fromId)
      const toIdx   = prev.findIndex((c) => c.id === toId)
      if (fromIdx === -1 || toIdx === -1) return prev
      const next = [...prev]
      const [moved] = next.splice(fromIdx, 1)
      next.splice(toIdx, 0, moved)
      return next
    })
  }, [])

  const visibleColumns = columns.filter((c) => c.visible)

  return { columns, visibleColumns, toggleColumn, reorderColumns }
}
