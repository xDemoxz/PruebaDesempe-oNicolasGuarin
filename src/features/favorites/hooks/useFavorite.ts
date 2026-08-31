import { useCallback, useEffect, useState } from 'react';
import {
  addFavorite,
  getFavorites,
  removeFavorite,
} from '@/features/favorites/services/favoriteService';
import { useAuth } from '@/context/authContext';
import { getErrorMessage } from '@/lib/errors';
import type { Event } from '@/types/event';

export function useFavorites() {
  // GET /favorites exige sesión. Si lo llamáramos sin token, el interceptor de
  // respuesta trataría el 401 como sesión vencida y echaría al visitante al
  // login solo por abrir el listado público. Por eso la carga es condicional.
  const { user, isLoading: isLoadingSession } = useAuth();

  const [favorites, setFavorites] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(false);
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
    // Esperamos a que la sesión esté resuelta: con isLoadingSession en true
    // todavía no sabemos si hay usuario.
    if (isLoadingSession) return;

    if (!user) return;

    // El efecto dispara la carga inicial; marcar "cargando" antes de la
    // petición es el propósito del hook, no una sincronización evitable.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [user, isLoadingSession, load]);

  const isFavorite = useCallback(
    (eventId: string) =>
      Boolean(user) && favorites.some((e) => e.id === eventId),
    [favorites, user],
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

  return {
    // Sin sesión no hay favoritos que mostrar: se deriva en vez de vaciar el
    // estado dentro del efecto al cerrar sesión.
    favorites: user ? favorites : [],
    isLoading,
    error,
    isFavorite,
    toggle,
    refetch: load,
    /** Hay sesión: quien consuma esto decide si togglear o mandar al login. */
    canUseFavorites: Boolean(user),
  };
}
