import { memo, useState, useCallback } from 'react'
import { RiArrowLeftSLine, RiArrowRightSLine } from 'react-icons/ri'
import { motion, AnimatePresence } from 'framer-motion'

const FALLBACK =
  'https://images.pexels.com/photos/1029243/pexels-photo-1029243.jpeg?auto=compress&cs=tinysrgb&w=400'

function ImageCarousel({ images = [], title = '' }) {
  const [current, setCurrent] = useState(0)
  const [dir, setDir]         = useState(1)

  const go = useCallback(
    (idx) => {
      setDir(idx > current ? 1 : -1)
      setCurrent(idx)
    },
    [current]
  )

  const prev = useCallback(() => {
    go((current - 1 + images.length) % images.length)
  }, [current, images.length, go])

  const next = useCallback(() => {
    go((current + 1) % images.length)
  }, [current, images.length, go])

  if (!images.length) {
    return (
      <div className="aspect-square bg-neutral-100 rounded-2xl flex items-center justify-center">
        <span className="text-sm text-neutral-400">No image available</span>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Main image */}
      <div
        className="relative aspect-square bg-neutral-50 rounded-2xl overflow-hidden group"
        aria-label={`Product images – ${current + 1} of ${images.length}`}
        role="region"
      >
        <AnimatePresence mode="wait" custom={dir}>
          <motion.img
            key={current}
            custom={dir}
            variants={{
              enter: (d) => ({ opacity: 0, x: d * 30 }),
              center: { opacity: 1, x: 0 },
              exit:  (d) => ({ opacity: 0, x: d * -30 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.2 }}
            src={images[current]}
            alt={`${title} – image ${current + 1}`}
            className="absolute inset-0 w-full h-full object-contain p-4"
            onError={(e) => { e.currentTarget.src = FALLBACK }}
            draggable={false}
          />
        </AnimatePresence>

        {images.length > 1 && (
          <>
            {/* Prev */}
            <button
              onClick={prev}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full shadow-soft flex items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
              aria-label="Previous image"
            >
              <RiArrowLeftSLine size={16} aria-hidden="true" />
            </button>

            {/* Next */}
            <button
              onClick={next}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full shadow-soft flex items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
              aria-label="Next image"
            >
              <RiArrowRightSLine size={16} aria-hidden="true" />
            </button>

            {/* Dot indicators */}
            <div
              className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5"
              role="tablist"
              aria-label="Image navigation"
            >
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => go(i)}
                  role="tab"
                  aria-selected={i === current}
                  aria-label={`View image ${i + 1}`}
                  className={`rounded-full transition-all duration-200 ${
                    i === current
                      ? 'w-4 h-1.5 bg-primary-600'
                      : 'w-1.5 h-1.5 bg-white/60 hover:bg-white/90'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div
          className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide"
          aria-label="Image thumbnails"
        >
          {images.map((src, i) => (
            <button
              key={i}
              onClick={() => go(i)}
              aria-label={`Thumbnail ${i + 1}`}
              aria-pressed={i === current}
              className={`flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-all ${
                i === current
                  ? 'border-primary-500 shadow-sm'
                  : 'border-neutral-200 opacity-65 hover:opacity-100 hover:border-neutral-300'
              }`}
            >
              <img
                src={src}
                alt={`${title} thumbnail ${i + 1}`}
                className="w-full h-full object-cover"
                onError={(e) => { e.currentTarget.src = FALLBACK }}
                draggable={false}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default memo(ImageCarousel)
