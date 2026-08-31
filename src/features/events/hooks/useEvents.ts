import { useCallback, useMemo, useState } from 'react';
import { useFetch } from '@/hooks/useFetch';
import {
  createEvent,
  deleteEvent,
  getEvent,
  getEvents,
  updateEvent,
} from '@/services/EventServices';
import { getErrorMessage } from '@/lib/errors';
import type { CreateEvent, Event, UpdateEvent } from '@/types/event';

export interface EventFilters {
  search: string;
  categoryId: string;
}

/**
 * Listado público con búsqueda y filtro por categoría.
 *
 * GET /events no pagina y devuelve el arreglo completo, así que filtramos en
 * cliente: evita depender de query params que el ValidationPipe del backend
 * podría rechazar con un 400, y hace que búsqueda y filtro se combinen sin
 * disparar una petición por cada tecla.
 */
export function useEvents() {
  const fetcher = useCallback(() => getEvents(), []);
  const { data, isLoading, error, refetch } = useFetch<Event[]>(fetcher);

  const [filters, setFilters] = useState<EventFilters>({
    search: '',
    categoryId: '',
  });

  const allEvents = useMemo(() => data ?? [], [data]);

  const events = useMemo(() => {
    const term = filters.search.trim().toLowerCase();

    return allEvents.filter((event) => {
      const matchesCategory =
        !filters.categoryId || event.categoryId === filters.categoryId;

      if (!term) return matchesCategory;

      const matchesTerm =
        event.name.toLowerCase().includes(term) ||
        event.location.toLowerCase().includes(term) ||
        (event.description?.toLowerCase().includes(term) ?? false);

      return matchesCategory && matchesTerm;
    });
  }, [allEvents, filters]);

  const setSearch = useCallback(
    (search: string) => setFilters((prev) => ({ ...prev, search })),
    [],
  );

  const setCategoryId = useCallback(
    (categoryId: string) => setFilters((prev) => ({ ...prev, categoryId })),
    [],
  );

  const resetFilters = useCallback(
    () => setFilters({ search: '', categoryId: '' }),
    [],
  );

  return {
    events,
    totalCount: allEvents.length,
    filters,
    setSearch,
    setCategoryId,
    resetFilters,
    isLoading,
    error,
    refetch,
  };
}

/** Detalle público de un evento. */
export function useEvent(id: string | undefined) {
  const fetcher = useCallback(() => getEvent(id!), [id]);
  const { data, isLoading, error, refetch } = useFetch<Event>(
    fetcher,
    Boolean(id),
  );

  return { event: data, isLoading, error, refetch };
}

/** Mutaciones de evento (el backend solo las permite a admin). */
export function useEventMutations() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async <T>(action: () => Promise<T>) => {
    setError(null);
    setIsSubmitting(true);
    try {
      return await action();
    } catch (err) {
      setError(getErrorMessage(err));
      throw err;
    } finally {
      // Sin este finally el botón queda deshabilitado para siempre tras un fallo.
      setIsSubmitting(false);
    }
  }, []);

  const create = useCallback(
    (dto: CreateEvent) => run(() => createEvent(dto)),
    [run],
  );

  const update = useCallback(
    (id: string, dto: UpdateEvent) => run(() => updateEvent(id, dto)),
    [run],
  );

  const remove = useCallback((id: string) => run(() => deleteEvent(id)), [run]);

  return { create, update, remove, isSubmitting, error };
}
