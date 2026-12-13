import { useEffect, useRef } from 'react'
import Loader from './Loader.jsx'
import ErrorMessage from './ErrorMessage.jsx'

function initials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function Facts({ details }) {
  const rows = [
    ['Роки показу', details.years],
    ['Статус', details.status],
    ['Тип', details.type],
    ['Мова', details.language],
    ['Тривалість серії', details.runtime],
    ['Рейтинг TVMaze', details.rating],
    ['Канал', details.channel],
    ['Розклад', details.schedule],
  ].filter(([, value]) => value)

  if (rows.length === 0) return null

  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-gray-500 dark:text-gray-400">{label}</dt>
          <dd className="text-gray-900 dark:text-gray-100">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Cast({ cast }) {
  if (cast.length === 0) return null
  return (
    <section className="mt-6">
      <h3 className="mb-3 text-base font-semibold text-gray-900 dark:text-gray-100">Актори</h3>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cast.map((person) => (
          <li key={person.id} className="flex items-center gap-2">
            {person.image ? (
              <img src={person.image} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-full object-cover" />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400"
              >
                {initials(person.name)}
              </span>
            )}
            <span className="min-w-0 text-sm">
              <span title={person.name} className="block truncate font-medium text-gray-900 dark:text-gray-100">
                {person.name}
              </span>
              {person.character && (
                <span title={`у ролі ${person.character}`} className="block truncate text-gray-500 dark:text-gray-400">
                  у ролі {person.character}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

const linkClass =
  'text-sm font-medium text-indigo-600 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded dark:text-indigo-400'

function Details({ details }) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row">
      {details.image ? (
        <img
          src={details.image}
          alt={`Постер: ${details.name}`}
          className="aspect-[2/3] w-40 shrink-0 self-center rounded-md object-cover sm:w-56 sm:self-start"
        />
      ) : (
        <div className="flex aspect-[2/3] w-40 shrink-0 items-center justify-center self-center rounded-md bg-gray-100 text-sm text-gray-500 sm:w-56 sm:self-start dark:bg-gray-800 dark:text-gray-400">
          Немає постера
        </div>
      )}
      <div className="min-w-0 flex-1">
        {details.genres.length > 0 && (
          <ul className="mb-4 flex flex-wrap gap-1">
            {details.genres.map((genre) => (
              <li key={genre} className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                {genre}
              </li>
            ))}
          </ul>
        )}
        <Facts details={details} />
        {details.summary.length > 0 && (
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
            {details.summary.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        )}
        {(details.officialSite || details.url) && (
          <div className="mt-4 flex flex-wrap gap-4">
            {details.officialSite && (
              <a href={details.officialSite} target="_blank" rel="noreferrer" className={linkClass}>
                Офіційний сайт ↗
              </a>
            )}
            {details.url && (
              <a href={details.url} target="_blank" rel="noreferrer" className={linkClass}>
                Сторінка на TVMaze ↗
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default function ShowDetailsModal({ show, status, details, error, onRetry, onClose }) {
  const dialogRef = useRef(null)
  const pressStartedOnBackdrop = useRef(false)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    const dialog = dialogRef.current
    const opener = document.activeElement
    const root = document.documentElement
    const prevOverflow = root.style.overflow

    root.style.overflow = 'hidden'
    dialog.showModal()

    // Esc: закриттям керує React, тому скасовуємо нативне закриття.
    const onCancel = (e) => {
      e.preventDefault()
      onCloseRef.current()
    }
    dialog.addEventListener('cancel', onCancel)

    return () => {
      dialog.removeEventListener('cancel', onCancel)
      if (dialog.open) dialog.close()
      root.style.overflow = prevOverflow
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])

  // Клік по затемненому фону потрапляє на сам <dialog>: вміст займає його повністю.
  // Перевіряємо й місце натискання, щоб виділення тексту з виходом за межі вікна його не закривало.
  function handleMouseDown(e) {
    pressStartedOnBackdrop.current = e.target === dialogRef.current
  }

  function handleClick(e) {
    if (e.target === dialogRef.current && pressStartedOnBackdrop.current) onClose()
    pressStartedOnBackdrop.current = false
  }

  const title = details?.name ?? show.name

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="show-details-title"
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-3xl overflow-hidden rounded-xl bg-transparent p-0 shadow-2xl backdrop:bg-black/60 dark:backdrop:bg-black/75"
    >
      <div className="max-h-[90vh] overflow-y-auto bg-white ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-800">
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-gray-200 bg-white px-5 py-4 dark:border-gray-800 dark:bg-gray-900">
          <h2 id="show-details-title" className="text-xl font-bold text-gray-900 dark:text-gray-100">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити"
            className="-m-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-2xl leading-none text-gray-500 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
          >
            ×
          </button>
        </header>
        <div className="px-5 py-5">
          {status === 'loading' && <Loader text="Завантаження деталей…" />}
          {status === 'error' && (
            <ErrorMessage
              message="Не вдалося завантажити деталі серіалу. Перевірте з'єднання з інтернетом і спробуйте ще раз."
              detail={error}
              onRetry={onRetry}
            />
          )}
          {status === 'success' && details && (
            <>
              <Details details={details} />
              <Cast cast={details.cast} />
            </>
          )}
        </div>
      </div>
    </dialog>
  )
}
