export default function Loader({ text = 'Завантаження серіалів…' }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 py-24 text-gray-600 dark:text-gray-300">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-indigo-600 dark:border-gray-700 dark:border-t-indigo-400" aria-hidden="true" />
      <span>{text}</span>
    </div>
  )
}
