import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/context/authContext';
import { useEvent, useEventMutations } from '@/features/events/hooks/useEvents';
import { useFavorites } from '@/features/favorites/hooks/useFavorite';
import { SafeImage } from '@/components/SafeImage';
import { formatEventDate, formatPrice } from '@/utils/format';

// Detalle PÚBLICO de un evento.
export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { role } = useAuth();
  const isAdmin = role === 'admin';

  const { event, isLoading, error } = useEvent(id);
  const { remove, isSubmitting, error: mutationError } = useEventMutations();
  const {
    isFavorite,
    toggle,
    canUseFavorites,
    error: favoritesError,
  } = useFavorites();

  async function handleDelete() {
    if (!event) return;
    if (!window.confirm(`¿Eliminar el evento "${event.name}"?`)) return;
    try {
      await remove(event.id);
      navigate('/events');
    } catch {
      // El mensaje ya quedó en mutationError
    }
  }

  function handleToggleFavorite() {
    if (!event) return;
    if (!canUseFavorites) {
      navigate('/login');
      return;
    }
    void toggle(event);
  }

  if (isLoading) {
    return (
      <p className="py-12 text-center text-gray-500">Cargando evento...</p>
    );
  }

  if (error || !event) {
    return (
      <div className="py-12 text-center">
        <p
          role="alert"
          className="mb-4 inline-block rounded bg-red-50 px-3 py-2 text-sm text-red-600"
        >
          {error ?? 'No se encontró el evento.'}
        </p>
        <p>
          <Link to="/events" className="text-blue-600 hover:underline">
            Volver a eventos
          </Link>
        </p>
      </div>
    );
  }

  const marked = isFavorite(event.id);

  return (
    <article>
      <Link
        to="/events"
        className="mb-4 inline-block text-sm text-gray-500 hover:text-blue-600"
      >
        ← Eventos
      </Link>

      {(mutationError || favoritesError) && (
        <p
          role="alert"
          className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-600"
        >
          {mutationError ?? favoritesError}
        </p>
      )}

      <div className="overflow-hidden rounded-lg bg-white shadow-sm">
        <SafeImage
          src={event.images?.[0]?.url}
          alt={event.name}
          className="h-64 w-full object-cover"
        />

        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl font-semibold text-gray-800">
              {event.name}
            </h1>

            <button
              onClick={handleToggleFavorite}
              aria-label={
                marked ? 'Quitar de favoritos' : 'Agregar a favoritos'
              }
              className="text-2xl leading-none transition hover:scale-110"
            >
              {marked ? '★' : '☆'}
            </button>
          </div>

          {event.description && (
            <p className="mt-3 text-gray-600">{event.description}</p>
          )}

          <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase text-gray-400">Fecha</dt>
              <dd className="text-gray-800">{formatEventDate(event.date)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-gray-400">Lugar</dt>
              <dd className="text-gray-800">{event.location}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-gray-400">Precio</dt>
              <dd className="font-semibold text-gray-900">
                {formatPrice(event.price)}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-gray-400">Cupos</dt>
              <dd className="text-gray-800">{event.capacity}</dd>
            </div>
          </dl>

          {/* Más de una imagen: galería secundaria */}
          {event.images?.length > 1 && (
            <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {event.images.slice(1).map((image) => (
                <SafeImage
                  key={image.id}
                  src={image.url}
                  alt={event.name}
                  className="h-24 w-full rounded object-cover"
                />
              ))}
            </div>
          )}

          {isAdmin && (
            <div className="mt-6 flex gap-3 border-t pt-6">
              <Link
                to={`/events/${event.id}/edit`}
                className="rounded bg-gray-200 px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-300"
              >
                Editar
              </Link>
              <button
                onClick={handleDelete}
                disabled={isSubmitting}
                className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isSubmitting ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
