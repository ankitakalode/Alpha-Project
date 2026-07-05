import { memo } from 'react'
import { RiStarFill, RiStarHalfLine, RiStarLine } from 'react-icons/ri'

function StarRating({ rating, showValue = true, size = 14 }) {
  const full  = Math.floor(rating)
  const half  = rating - full >= 0.5
  const empty = 5 - full - (half ? 1 : 0)

  return (
    <div
      className="flex items-center gap-1"
      aria-label={`Rating: ${rating.toFixed(1)} out of 5`}
      role="img"
    >
      <span className="flex items-center" aria-hidden="true">
        {Array.from({ length: full  }).map((_, i) => (
          <RiStarFill    key={`f${i}`} size={size} className="text-warning-500" />
        ))}
        {half && <RiStarHalfLine size={size} className="text-warning-500" />}
        {Array.from({ length: empty }).map((_, i) => (
          <RiStarLine    key={`e${i}`} size={size} className="text-neutral-300" />
        ))}
      </span>
      {showValue && (
        <span className="text-xs font-medium text-neutral-600">{rating.toFixed(1)}</span>
      )}
    </div>
  )
}

export default memo(StarRating)
