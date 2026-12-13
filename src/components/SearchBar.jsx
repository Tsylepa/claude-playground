import { useRef } from 'react'

export default function SearchBar({ value, onChange, resultCount }) {
  const inputRef = useRef(null)

  function clear() {
    onChange('')
    inputRef.current?.focus()
  }

  return (
    <div className="mb-6">
      <label htmlFor="show-search" className="sr-only">
        Пошук за назвою
      </label>
      <div className="relative max-w-md">
        <input
          ref={inputRef}
          id="show-search"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && value && clear()}
          placeholder="Пошук серіалу за назвою…"
          autoComplete="off"
          className="w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-indigo-400"
        />
        {value && (
          <button
            type="button"
            onClick={clear}
            aria-label="Очистити пошук"
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-md text-xl leading-none text-gray-400 hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            ×
          </button>
        )}
      </div>
      <p aria-live="polite" className="mt-2 min-h-5 text-sm text-gray-500 dark:text-gray-400">
        {resultCount !== null && `Знайдено: ${resultCount}`}
      </p>
    </div>
  )
}
