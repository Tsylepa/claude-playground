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

export async function fetchShows(signal) {
  let res
  try {
    res = await fetch(`${BASE_URL}/shows?page=0`, { signal })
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
  return data.map(toShow)
}
