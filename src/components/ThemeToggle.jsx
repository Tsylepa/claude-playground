export default function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      onClick={onToggle}
      className="group inline-flex items-center gap-2 rounded-full text-sm font-medium text-gray-700 focus:outline-none dark:text-gray-200"
    >
      <span>Темна тема</span>
      {/* Доріжка слайдера: повзунок їде праворуч, коли темна тема ввімкнена. */}
      <span
        aria-hidden="true"
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors group-focus-visible:ring-2 group-focus-visible:ring-indigo-500 group-focus-visible:ring-offset-2 dark:group-focus-visible:ring-offset-gray-900 ${
          isDark ? 'bg-indigo-500' : 'bg-gray-300'
        }`}
      >
        <span className={`absolute left-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs leading-none shadow transition-transform ${
            isDark ? 'translate-x-5 text-indigo-600' : 'translate-x-0 text-gray-600'
          }`}>
          {isDark ? '☾' : '☀'}
        </span>
      </span>
    </button>
  )
}
