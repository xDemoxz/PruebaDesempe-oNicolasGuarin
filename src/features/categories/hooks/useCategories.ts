import { useCallback, useState } from 'react';
import { useFetch } from '@/hooks/useFetch';
import {
  createCategory,
  deleteCategory,
  getCategories,
  getCategory,
  updateCategory,
} from '@/features/categories/services/categoryService';
import { getEvents } from '@/services/EventServices';
import { getErrorMessage } from '@/lib/errors';
import type {
  Category,
  CreateCategory,
  UpdateCategory,
} from '@/types/category';
import type { Event } from '@/types/event';

/** Listado público de categorías. */
export function useCategories() {
  const fetcher = useCallback(() => getCategories(), []);
  const { data, isLoading, error, refetch } = useFetch<Category[]>(fetcher);

  return {
    categories: data ?? [], // null = "aún no cargó"; [] = "cargó y está vacío"
    isLoading,
    error,
    refetch,
  };
}

/**
 * Detalle de una categoría junto con sus eventos.
 *
 * Los eventos se derivan de GET /events filtrando por categoryId en vez de
 * confiar en que GET /categories/:id los traiga embebidos: así funciona con o
 * sin relación eager en el backend.
 */
export function useCategoryDetail(id: string | undefined) {
  const categoryFetcher = useCallback(() => getCategory(id!), [id]);
  const eventsFetcher = useCallback(() => getEvents(), []);

  const {
    data: category,
    isLoading: isLoadingCategory,
    error: categoryError,
    refetch: refetchCategory,
  } = useFetch<Category>(categoryFetcher, Boolean(id));

  const {
    data: allEvents,
    isLoading: isLoadingEvents,
    error: eventsError,
  } = useFetch<Event[]>(eventsFetcher, Boolean(id));

  const events: Event[] = (allEvents ?? []).filter(
    (event) => event.categoryId === id,
  );

  return {
    category,
    events,
    isLoading: isLoadingCategory || isLoadingEvents,
    error: categoryError ?? eventsError,
    refetch: refetchCategory,
  };
}

/**
 * Mutaciones de categoría (solo admin en el backend).
 * Separadas de la lectura: los formularios no necesitan el listado y el
 * listado no necesita el estado de envío.
 */
export function useCategoryMutations() {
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
      // Sin este finally el botón queda deshabilitado para siempre si falla.
      setIsSubmitting(false);
    }
  }, []);

  const create = useCallback(
    (dto: CreateCategory) => run(() => createCategory(dto)),
    [run],
  );

  const update = useCallback(
    (id: string, dto: UpdateCategory) => run(() => updateCategory(id, dto)),
    [run],
  );

  const remove = useCallback(
    (id: string) => run(() => deleteCategory(id)),
    [run],
  );

  return { create, update, remove, isSubmitting, error, setError };
}
