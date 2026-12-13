export default function ShowCard({ show, onSelect }) {
  return (
    <article className="relative flex flex-col overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-gray-200 transition-shadow hover:shadow-md dark:bg-gray-900 dark:ring-gray-800">
      {show.image ? (
        <img src={show.image} alt={`Постер: ${show.name}`} loading="lazy" className="aspect-[2/3] w-full object-cover" />
      ) : (
        <div className="flex aspect-[2/3] w-full items-center justify-center bg-gray-100 text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400">
          Немає постера
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-3">
        <h2 className="font-semibold leading-tight text-gray-900 dark:text-gray-100">{show.name}</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">{show.year ?? '—'}</p>
        {show.genres.length > 0 ? (
          <ul className="flex flex-wrap gap-1">
            {show.genres.map((genre) => (
              <li key={genre} className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                {genre}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-gray-500 dark:text-gray-400">—</p>
        )}
      </div>
      {/* Кнопка на всю картку: заголовок і список не можна класти всередину <button>, тож вона лежить поверх. */}
      <button
        type="button"
        onClick={() => onSelect?.(show)}
        aria-haspopup="dialog"
        aria-label={`Детальніше: ${show.name}`}
        className="absolute inset-0 cursor-pointer rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
      />
    </article>
  )
}
