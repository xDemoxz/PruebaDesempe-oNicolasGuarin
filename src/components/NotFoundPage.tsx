import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-3xl font-semibold text-gray-800">404</h1>
      <p className="mt-2 text-gray-600">Esta página no existe.</p>
      <Link
        to="/"
        className="mt-6 inline-block rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        Volver al inicio
      </Link>
    </div>
  );
}
