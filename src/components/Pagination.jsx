// Повертає номери сторінок для показу: перша, остання, поточна ±1, а між ними '…'.
function getPageItems(current, total) {
  const pages = new Set([1, total, current - 1, current, current + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const items = []
  sorted.forEach((page, i) => {
    const prev = sorted[i - 1]
    if (prev !== undefined && page - prev === 2) items.push(prev + 1)
    else if (prev !== undefined && page - prev > 2) items.push(`gap-${prev}`)
    items.push(page)
  })
  return items
}

const baseBtn =
  'min-w-9 rounded-md px-3 py-1.5 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-950'

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label="Сторінки каталогу" className="mt-8 flex flex-col items-center gap-3">
      <ul className="flex flex-wrap items-center justify-center gap-1">
        <li>
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            className={`${baseBtn} bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white dark:bg-gray-900 dark:text-gray-200 dark:ring-gray-700 dark:hover:bg-gray-800 dark:disabled:hover:bg-gray-900`}
          >
            ← Назад
          </button>
        </li>
        {getPageItems(page, totalPages).map((item) =>
          typeof item === 'string' ? (
            <li key={item} className="px-1 text-gray-400 dark:text-gray-500" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                onClick={() => onPageChange(item)}
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Сторінка ${item}`}
                className={
                  item === page
                    ? `${baseBtn} bg-indigo-600 text-white dark:bg-indigo-500`
                    : `${baseBtn} bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-100 dark:bg-gray-900 dark:text-gray-200 dark:ring-gray-700 dark:hover:bg-gray-800`
                }
              >
                {item}
              </button>
            </li>
          ),
        )}
        <li>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages}
            className={`${baseBtn} bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white dark:bg-gray-900 dark:text-gray-200 dark:ring-gray-700 dark:hover:bg-gray-800 dark:disabled:hover:bg-gray-900`}
          >
            Далі →
          </button>
        </li>
      </ul>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Сторінка {page} з {totalPages}
      </p>
    </nav>
  )
}
