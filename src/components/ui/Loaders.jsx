import { memo } from 'react'

export function SkeletonBox({ className = '' }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />
}

export function CardSkeleton() {
  return (
    <div className="card p-5" aria-hidden="true">
      <div className="flex items-center justify-between mb-4">
        <SkeletonBox className="h-3.5 w-24 rounded" />
        <SkeletonBox className="h-9 w-9 rounded-xl" />
      </div>
      <SkeletonBox className="h-7 w-32 rounded mb-2" />
      <SkeletonBox className="h-3 w-20 rounded" />
    </div>
  )
}

export function TableRowSkeleton({ cols = 6 }) {
  const widths = ['w-10', 'w-32', 'w-20', 'w-16', 'w-24', 'w-16', 'w-20', 'w-14']
  return (
    <tr aria-hidden="true">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <SkeletonBox className={`h-4 rounded ${widths[i] ?? 'w-20'}`} />
        </td>
      ))}
    </tr>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden="true">
      <SkeletonBox className="w-full h-44" />
      <div className="p-4 space-y-2">
        <SkeletonBox className="h-4 w-3/4 rounded" />
        <SkeletonBox className="h-3 w-1/2 rounded" />
        <div className="flex justify-between mt-3">
          <SkeletonBox className="h-5 w-16 rounded" />
          <SkeletonBox className="h-4 w-12 rounded" />
        </div>
      </div>
    </div>
  )
}

export function PageLoader() {
  return (
    <div
      className="flex items-center justify-center min-h-[60vh]"
      role="status"
      aria-label="Loading page"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
        <p className="text-sm text-neutral-500">Loading…</p>
      </div>
    </div>
  )
}
