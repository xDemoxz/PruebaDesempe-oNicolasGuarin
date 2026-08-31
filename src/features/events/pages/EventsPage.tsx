import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/authContext';
import { useEvents } from '@/features/events/hooks/useEvents';
import { useCategories } from '@/features/categories/hooks/useCategories';
import { useFavorites } from '@/features/favorites/hooks/useFavorite';
import { EventCard } from '@/components/EventCard';
import type { Event } from '@/types/event';

// Listado PÚBLICO de eventos con búsqueda y filtro por categoría combinables.
export default function EventsPage() {
  const { user, role } = useAuth();
  const isAdmin = role === 'admin';
  const navigate = useNavigate();

  const {
    events,
    totalCount,
    filters,
    setSearch,
    setCategoryId,
    resetFilters,
    isLoading,
    error,
  } = useEvents();

  const { categories } = useCategories();
  const {
    isFavorite,
    toggle,
    canUseFavorites,
    error: favoritesError,
  } = useFavorites();

  // El botón de favorito se ve siempre; al visitante lo mandamos al login en
  // vez de disparar una petición que el backend rechazaría con 401.
  function handleToggleFavorite(event: Event) {
    if (!canUseFavorites) {
      navigate('/login');
      return;
    }
    void toggle(event);
  }

  const hasFilters = Boolean(filters.search || filters.categoryId);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-800">Eventos</h1>

        {isAdmin && (
          <Link
            to="/events/new"
            className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Nuevo evento
          </Link>
        )}
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          aria-label="Buscar eventos"
          placeholder="Buscar por nombre, lugar o descripción..."
          value={filters.search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
        />

        <select
          aria-label="Filtrar por categoría"
          value={filters.categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="rounded border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
        >
          <option value="">Todas las categorías</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="rounded bg-gray-200 px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-300"
          >
            Limpiar
          </button>
        )}
      </div>

      {(error || favoritesError) && (
        <p
          role="alert"
          className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-600"
        >
          {error ?? favoritesError}
        </p>
      )}

      {!user && (
        <p className="mb-4 rounded bg-blue-50 px-3 py-2 text-sm text-blue-700">
          Inicia sesión para guardar eventos en tus favoritos.
        </p>
      )}

      {/* Tres estados distintos, no dos: cargando, sin datos, y sin resultados
          para el filtro actual. */}
      {isLoading ? (
        <p className="py-12 text-center text-gray-500">Cargando eventos...</p>
      ) : events.length === 0 ? (
        <p className="py-12 text-center text-gray-500">
          {totalCount === 0
            ? 'Todavía no hay eventos publicados.'
            : 'Ningún evento coincide con la búsqueda.'}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              isFavorite={isFavorite(event.id)}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
