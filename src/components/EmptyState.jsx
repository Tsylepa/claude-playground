export default function EmptyState({ query }) {
  return (
    <div role="status" className="mx-auto max-w-md rounded-lg border border-gray-200 bg-white p-6 text-center dark:border-gray-800 dark:bg-gray-900">
      <p className="font-semibold text-gray-800 dark:text-gray-100">За запитом «{query}» нічого не знайдено.</p>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Спробуйте іншу назву або перевірте написання.</p>
    </div>
  )
}
