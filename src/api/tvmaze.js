const BASE_URL = (import.meta.env.VITE_TVMAZE_API_URL || 'https://api.tvmaze.com').replace(/\/+$/, '')

function toShow(raw) {
  return {
    id: raw.id,
    name: raw.name,
    year: raw.premiered ? raw.premiered.slice(0, 4) : null,
    genres: Array.isArray(raw.genres) ? raw.genres : [],
    image: raw.image?.medium ?? null,
  }
}

// Спільна функція запиту: мережеві помилки, HTTP-статус, розбір JSON і перевірка, що прийшов масив.
async function requestJson(path, signal) {
  let res
  try {
    res = await fetch(`${BASE_URL}${path}`, { signal })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new Error('не вдалося отримати відповідь від сервера')
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`)
  }
  const data = await res.json()
  if (!Array.isArray(data)) {
    throw new Error('Неочікуваний формат відповіді')
  }
  return data
}

export async function fetchShows(signal) {
  const data = await requestJson('/shows?page=0', signal)
  return data.map(toShow)
}

// TVMaze повертає щонайбільше 10 результатів у форматі [{ score, show }].
export async function searchShows(query, signal) {
  const data = await requestJson(`/search/shows?q=${encodeURIComponent(query)}`, signal)
  return data.filter((r) => r?.show).map((r) => toShow(r.show))
}
