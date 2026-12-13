export default function EmptyState({ query }) {
  return (
    <div role="status" className="mx-auto max-w-md rounded-lg border border-gray-200 bg-white p-6 text-center">
      <p className="font-semibold text-gray-800">За запитом «{query}» нічого не знайдено.</p>
      <p className="mt-2 text-sm text-gray-500">Спробуйте іншу назву або перевірте написання.</p>
    </div>
  )
}
