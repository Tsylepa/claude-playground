import { useEffect, useState } from 'react'
import { fetchShowDetails, fetchShows, searchShows } from './api/tvmaze.js'
import Loader from './components/Loader.jsx'
import ErrorMessage from './components/ErrorMessage.jsx'
import ShowGrid from './components/ShowGrid.jsx'
import Pagination from './components/Pagination.jsx'
import SearchBar from './components/SearchBar.jsx'
import EmptyState from './components/EmptyState.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import ShowDetailsModal from './components/ShowDetailsModal.jsx'
import { useTheme } from './theme.js'

const PAGE_SIZE = 20
const SEARCH_DEBOUNCE_MS = 300

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const [status, setStatus] = useState('loading')
  const [shows, setShows] = useState([])
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [page, setPage] = useState(1)

  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [searchStatus, setSearchStatus] = useState('idle')
  const [searchResults, setSearchResults] = useState([])
  const [searchError, setSearchError] = useState(null)
  // Запит, якому належать searchStatus/searchResults: поки він не збігається з поточним, показуємо завантаження.
  const [resultsFor, setResultsFor] = useState('')
  const [searchAttempt, setSearchAttempt] = useState(0)

  // Деталі серіалу для модального вікна. Стан каталогу, пошуку й сторінки вікно не змінює.
  const [selectedShow, setSelectedShow] = useState(null)
  const [detailsStatus, setDetailsStatus] = useState('loading')
  const [details, setDetails] = useState(null)
  const [detailsError, setDetailsError] = useState(null)
  const [detailsAttempt, setDetailsAttempt] = useState(0)
  // id серіалу, якому належать detailsStatus/details: поки він не збігається з вибраним, показуємо завантаження.
  const [detailsFor, setDetailsFor] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading')
    setError(null)

    fetchShows(controller.signal)
      .then((data) => {
        setShows(data)
        setPage(1)
        setStatus('success')
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(err.message)
        setStatus('error')
      })

    return () => controller.abort()
  }, [attempt])

  // Порожній запит застосовуємо одразу, щоб після очищення повний каталог повертався без затримки.
  useEffect(() => {
    if (!query.trim()) {
      setDebouncedQuery('')
      return
    }
    const id = setTimeout(() => setDebouncedQuery(query), SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(id)
  }, [query])

  const searchTerm = debouncedQuery.trim()

  useEffect(() => {
    setPage(1)
    if (!searchTerm) {
      setSearchStatus('idle')
      setSearchResults([])
      setSearchError(null)
      setResultsFor('')
      return
    }

    const controller = new AbortController()
    setSearchStatus('loading')
    setSearchError(null)

    searchShows(searchTerm, controller.signal)
      .then((data) => {
        setSearchResults(data)
        setSearchStatus('success')
        setResultsFor(searchTerm)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setSearchError(err.message)
        setSearchStatus('error')
        setResultsFor(searchTerm)
      })

    return () => controller.abort()
  }, [searchTerm, searchAttempt])

  const selectedId = selectedShow?.id ?? null

  useEffect(() => {
    if (selectedId === null) return
    const controller = new AbortController()
    setDetailsStatus('loading')
    setDetailsError(null)

    fetchShowDetails(selectedId, controller.signal)
      .then((data) => {
        setDetails(data)
        setDetailsStatus('success')
        setDetailsFor(selectedId)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setDetailsError(err.message)
        setDetailsStatus('error')
        setDetailsFor(selectedId)
      })

    return () => controller.abort()
  }, [selectedId, detailsAttempt])

  // Порівнюємо з тим, що зараз у полі, а не з запитом після debounce: щойно текст змінився,
  // попередні результати належать іншому запиту, тож одразу показуємо «Пошук…».
  // Обчислюємо під час рендеру, бо ефект вмикає 'loading' лише після відмальовування.
  const liveTerm = query.trim()
  const effectiveSearchStatus = !liveTerm ? 'idle' : resultsFor !== liveTerm ? 'loading' : searchStatus
  const isSearching = effectiveSearchStatus !== 'idle'
  const visibleShows = isSearching ? searchResults : shows
  const totalPages = Math.max(1, Math.ceil(visibleShows.length / PAGE_SIZE))
  const pageShows = visibleShows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function goToPage(next) {
    setPage(Math.min(Math.max(next, 1), totalPages))
    window.scrollTo({ top: 0 })
  }

  const results = (
    <>
      <ShowGrid shows={pageShows} onSelect={setSelectedShow} />
      <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} />
    </>
  )

  let content
  if (isSearching) {
    if (effectiveSearchStatus === 'loading') content = <Loader text="Пошук…" />
    else if (effectiveSearchStatus === 'error')
      content = (
        <ErrorMessage
          message="Не вдалося виконати пошук. Перевірте з'єднання з інтернетом і спробуйте ще раз."
          detail={searchError}
          onRetry={() => setSearchAttempt((n) => n + 1)}
        />
      )
    else if (searchResults.length === 0) content = <EmptyState query={resultsFor} />
    else content = results
  } else {
    if (status === 'loading') content = <Loader />
    else if (status === 'error') content = <ErrorMessage detail={error} onRetry={() => setAttempt((n) => n + 1)} />
    else content = results
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Каталог серіалів</h1>
          <div className="flex items-center gap-4">
            <a
              href="https://www.tvmaze.com"
              target="_blank"
              rel="noreferrer"
              className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              Дані: TVMaze
            </a>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        <SearchBar
          value={query}
          onChange={setQuery}
          resultCount={effectiveSearchStatus === 'success' ? searchResults.length : null}
        />
        {content}
      </main>
      {selectedShow && (
        <ShowDetailsModal
          key={selectedShow.id}
          show={selectedShow}
          status={detailsFor === selectedShow.id ? detailsStatus : 'loading'}
          details={details?.id === selectedShow.id ? details : null}
          error={detailsError}
          onRetry={() => setDetailsAttempt((n) => n + 1)}
          onClose={() => setSelectedShow(null)}
        />
      )}
    </div>
  )
}
