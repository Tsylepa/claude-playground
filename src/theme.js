import { useEffect, useState } from 'react'

const STORAGE_KEY = 'theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

function readStoredTheme() {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

function applyTheme(theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
}

// Початкову тему вже поставив inline-скрипт в index.html (до першого відмальовування),
// тому стан беремо з класу на <html>, щоб не було розбіжності.
export function useTheme() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  )
  const [hasChoice, setHasChoice] = useState(() => readStoredTheme() !== null)

  // Поки користувач нічого не вибрав, стежимо за системною темою.
  useEffect(() => {
    if (hasChoice) return
    const media = window.matchMedia(DARK_QUERY)
    const onChange = (e) => {
      const next = e.matches ? 'dark' : 'light'
      applyTheme(next)
      setTheme(next)
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [hasChoice])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    setTheme(next)
    setHasChoice(true)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Сховище недоступне: тема діє до перезавантаження.
    }
  }

  return { theme, toggleTheme }
}
