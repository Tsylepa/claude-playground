import { useEffect, useState } from 'react'
import { fetchShows } from './api/tvmaze.js'
import Loader from './components/Loader.jsx'
import ErrorMessage from './components/ErrorMessage.jsx'
import ShowGrid from './components/ShowGrid.jsx'
import Pagination from './components/Pagination.jsx'

const PAGE_SIZE = 20

export default function App() {
  const [status, setStatus] = useState('loading')
  const [shows, setShows] = useState([])
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [page, setPage] = useState(1)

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

  const totalPages = Math.max(1, Math.ceil(shows.length / PAGE_SIZE))
  const pageShows = shows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function goToPage(next) {
    setPage(Math.min(Math.max(next, 1), totalPages))
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-baseline justify-between px-4 py-5">
          <h1 className="text-2xl font-bold text-gray-900">Каталог серіалів</h1>
          <a href="https://www.tvmaze.com" target="_blank" rel="noreferrer" className="text-sm text-gray-500 hover:text-gray-700">
            Дані: TVMaze
          </a>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        {status === 'loading' && <Loader />}
        {status === 'error' && <ErrorMessage detail={error} onRetry={() => setAttempt((n) => n + 1)} />}
        {status === 'success' && (
          <>
            <ShowGrid shows={pageShows} />
            <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} />
          </>
        )}
      </main>
    </div>
  )
}
