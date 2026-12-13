export default function Loader() {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 py-24 text-gray-600">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-indigo-600" aria-hidden="true" />
      <span>Завантаження серіалів…</span>
    </div>
  )
}
