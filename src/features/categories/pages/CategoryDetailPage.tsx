import { Link, useParams } from 'react-router-dom';
import { useAuth } from '@/context/authContext';
import { useCategoryDetail } from '@/features/categories/hooks/useCategories';
import { EventCard } from '@/components/EventCard';

// Detalle PÚBLICO de una categoría con los eventos que le pertenecen.
export default function CategoryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { role } = useAuth();
  const isAdmin = role === 'admin';

  const { category, events, isLoading, error } = useCategoryDetail(id);

  if (isLoading) {
    return (
      <p className="py-12 text-center text-gray-500">Cargando categoría...</p>
    );
  }

  if (error || !category) {
    return (
      <div className="py-12 text-center">
        <p
          role="alert"
          className="mb-4 inline-block rounded bg-red-50 px-3 py-2 text-sm text-red-600"
        >
          {error ?? 'No se encontró la categoría.'}
        </p>
        <p>
          <Link to="/categories" className="text-blue-600 hover:underline">
            Volver a categorías
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <Link
        to="/categories"
        className="mb-4 inline-block text-sm text-gray-500 hover:text-blue-600"
      >
        ← Categorías
      </Link>

      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            {category.name}
          </h1>
          {category.description && (
            <p className="mt-1 text-gray-600">{category.description}</p>
          )}
        </div>

        {isAdmin && (
          <div className="flex shrink-0 gap-3">
            <Link
              to={`/categories/${category.id}/edit`}
              className="rounded bg-gray-200 px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-300"
            >
              Editar categoría
            </Link>
            {/* El formulario de evento se abre pre-asociado a esta categoría */}
            <Link
              to={`/events/new?categoryId=${category.id}`}
              className="rounded bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Nuevo evento
            </Link>
          </div>
        )}
      </div>

      <h2 className="mb-4 text-lg font-medium text-gray-700">
        Eventos ({events.length})
      </h2>

      {events.length === 0 ? (
        <p className="py-12 text-center text-gray-500">
          Esta categoría todavía no tiene eventos.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
