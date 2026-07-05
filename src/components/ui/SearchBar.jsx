import { memo, useCallback } from 'react'
import { RiSearchLine, RiCloseLine } from 'react-icons/ri'

function SearchBar({ value, onChange, placeholder = 'Search…', className = '' }) {
  const handleClear = useCallback(() => onChange(''), [onChange])

  return (
    <div className={`relative ${className}`}>
      <RiSearchLine
        size={15}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input-field pl-8 pr-8"
        aria-label={placeholder}
        autoComplete="off"
        spellCheck="false"
      />
      {value && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-neutral-400 hover:text-neutral-600 transition-colors"
          aria-label="Clear search"
        >
          <RiCloseLine size={14} />
        </button>
      )}
    </div>
  )
}

export default memo(SearchBar)
