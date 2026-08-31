import { useCallback, useEffect, useState } from 'react';
import {
  addFavorite,
  getFavorites,
  removeFavorite,
} from '@/features/favorites/services/favoriteService';
import { getErrorMessage } from '@/lib/errors';
import type { Event } from '@/types/event';

export function useFavorites() {
  const [favorites, setFavorites] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setFavorites(await getFavorites());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // El efecto dispara la carga inicial: marcar "cargando" antes de la
    // petición es el propósito del hook, no una sincronización evitable.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const isFavorite = useCallback(
    (eventId: string) => favorites.some((e) => e.id === eventId),
    [favorites],
  );

  const toggle = useCallback(
    async (event: Event) => {
      const wasFavorite = favorites.some((p) => p.id === event.id);

      // Optimistic update: la UI responde de inmediato y se revierte si falla.
      setFavorites((prev) =>
        wasFavorite ? prev.filter((p) => p.id !== event.id) : [...prev, event],
      );

      try {
        if (wasFavorite) {
          await removeFavorite(event.id);
        } else {
          await addFavorite(event.id);
        }
      } catch (err) {
        setFavorites((prev) =>
          wasFavorite
            ? [...prev, event]
            : prev.filter((p) => p.id !== event.id),
        );
        setError(getErrorMessage(err));
      }
    },
    [favorites],
  );

  return { favorites, isLoading, error, isFavorite, toggle, refetch: load };
}
