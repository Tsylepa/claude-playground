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

// Спільна функція запиту: мережеві помилки, HTTP-статус, розбір JSON і перевірка формату відповіді.
async function requestJson(path, signal, { expectArray = true } = {}) {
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
  const validShape = expectArray ? Array.isArray(data) : data !== null && typeof data === 'object' && !Array.isArray(data)
  if (!validShape) {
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

const STATUS_LABELS = {
  Running: 'Виходить',
  Ended: 'Завершено',
  'To Be Determined': 'Невідомо',
  'In Development': 'У розробці',
}

const TYPE_LABELS = {
  Scripted: 'Ігровий',
  Animation: 'Анімація',
  Reality: 'Реаліті',
  'Talk Show': 'Ток-шоу',
  Documentary: 'Документальний',
  'Game Show': 'Гра-шоу',
  News: 'Новини',
  Sports: 'Спорт',
  Variety: 'Вар\'єте',
  'Award Show': 'Церемонія нагородження',
  'Panel Show': 'Панельне шоу',
}

const DAY_LABELS = {
  Monday: 'Пн',
  Tuesday: 'Вт',
  Wednesday: 'Ср',
  Thursday: 'Чт',
  Friday: 'Пт',
  Saturday: 'Сб',
  Sunday: 'Нд',
}

// Непорожній рядок без зайвих пробілів або null.
function text(value) {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

function positiveNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null
}

function httpUrl(value) {
  const url = text(value)
  return url && /^https?:\/\//i.test(url) ? url : null
}

function year(date) {
  const value = text(date)
  return value && /^\d{4}/.test(value) ? value.slice(0, 4) : null
}

function formatYears(raw) {
  const start = year(raw.premiered)
  if (!start) return null
  const end = year(raw.ended)
  if (end) return end === start ? start : `${start} – ${end}`
  return raw.status === 'Running' ? `${start} – досі` : start
}

function formatChannel(raw) {
  const channel = raw.network ?? raw.webChannel
  const name = text(channel?.name)
  if (!name) return null
  const country = text(channel?.country?.name)
  return country ? `${name} (${country})` : name
}

function formatSchedule(schedule) {
  const days = Array.isArray(schedule?.days) ? schedule.days.map((d) => DAY_LABELS[d] ?? text(d)).filter(Boolean) : []
  const time = text(schedule?.time)
  if (days.length && time) return `${days.join(', ')} о ${time}`
  if (days.length) return days.join(', ')
  return time
}

// Опис як масив абзаців простого тексту: textContent склеює <p> і <br> впритул, тому розбиваємо їх окремо.
function formatSummary(html) {
  const value = text(html)
  if (!value) return []
  const doc = new DOMParser().parseFromString(value, 'text/html')
  doc.body.querySelectorAll('br').forEach((br) => br.replaceWith('\n'))
  const blocks = doc.body.querySelectorAll('p')
  const parts = blocks.length ? [...blocks].map((p) => p.textContent) : [doc.body.textContent]
  return parts
    .flatMap((part) => (part ?? '').split('\n'))
    .map((part) => text(part.replace(/\s+/g, ' ')))
    .filter(Boolean)
}

function toCast(embedded) {
  if (!Array.isArray(embedded?.cast)) return []
  const seen = new Set()
  const cast = []
  for (const item of embedded.cast) {
    const name = text(item?.person?.name)
    const id = item?.person?.id
    if (!name || id == null || seen.has(id)) continue
    seen.add(id)
    cast.push({
      id,
      name,
      character: text(item?.character?.name),
      image: httpUrl(item?.person?.image?.medium),
    })
    if (cast.length === 8) break
  }
  return cast
}

// Нормалізує деталі: кожне необов'язкове поле або непорожнє значення, або null (summary, genres, cast — масиви, можуть бути порожні).
function toShowDetails(raw) {
  const rating = positiveNumber(raw.rating?.average)
  const runtime = positiveNumber(raw.runtime ?? raw.averageRuntime)
  const status = text(raw.status)
  const type = text(raw.type)
  return {
    id: raw.id,
    name: text(raw.name) ?? 'Без назви',
    image: httpUrl(raw.image?.original) ?? httpUrl(raw.image?.medium),
    genres: Array.isArray(raw.genres) ? raw.genres.map(text).filter(Boolean) : [],
    years: formatYears(raw),
    status: status ? (STATUS_LABELS[status] ?? status) : null,
    type: type ? (TYPE_LABELS[type] ?? type) : null,
    language: text(raw.language),
    runtime: runtime ? `${runtime} хв` : null,
    rating: rating ? `${rating} / 10` : null,
    channel: formatChannel(raw),
    schedule: formatSchedule(raw.schedule),
    summary: formatSummary(raw.summary),
    officialSite: httpUrl(raw.officialSite),
    url: httpUrl(raw.url),
    cast: toCast(raw._embedded),
  }
}

export async function fetchShowDetails(id, signal) {
  const data = await requestJson(`/shows/${encodeURIComponent(id)}?embed=cast`, signal, { expectArray: false })
  return toShowDetails(data)
}
