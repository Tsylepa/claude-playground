export default function ShowCard({ show }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-gray-200">
      {show.image ? (
        <img src={show.image} alt={`Постер: ${show.name}`} loading="lazy" className="aspect-[2/3] w-full object-cover" />
      ) : (
        <div className="flex aspect-[2/3] w-full items-center justify-center bg-gray-100 text-sm text-gray-500">
          Немає постера
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-3">
        <h2 className="font-semibold leading-tight text-gray-900">{show.name}</h2>
        <p className="text-sm text-gray-600">{show.year ?? '—'}</p>
        {show.genres.length > 0 ? (
          <ul className="flex flex-wrap gap-1">
            {show.genres.map((genre) => (
              <li key={genre} className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">
                {genre}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-gray-500">—</p>
        )}
      </div>
    </article>
  )
}
