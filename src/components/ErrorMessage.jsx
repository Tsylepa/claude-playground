export default function ErrorMessage({
  message = "Не вдалося завантажити серіали. Перевірте з'єднання з інтернетом і спробуйте ще раз.",
  detail,
  onRetry,
}) {
  return (
    <div role="alert" className="mx-auto max-w-md rounded-lg border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/40">
      <p className="font-semibold text-red-800 dark:text-red-200">{message}</p>
      {detail && <p className="mt-2 text-sm text-red-700 dark:text-red-300">Деталі: {detail}</p>}
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 dark:bg-red-700 dark:hover:bg-red-600 dark:focus-visible:ring-offset-gray-950"
      >
        Спробувати ще раз
      </button>
    </div>
  )
}
