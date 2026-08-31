import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/lib/errors';

interface FetchState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
}

interface UseFetchResult<T> extends FetchState<T> {
  refetch: () => void;
}

/**
 * Hook genérico de lectura: envuelve cualquier función de la capa de servicios
 * y se encarga del trío data/isLoading/error, del disparo dentro de un
 * useEffect y de descartar respuestas que llegan fuera de orden.
 *
 * `fetcher` DEBE venir memoizado (useCallback) por quien lo llama; si no, el
 * efecto se vuelve a disparar en cada render.
 *
 * Un solo objeto de estado en vez de tres useState: así la transición a
 * "cargando" es una única actualización y no tres renders encadenados.
 */
export function useFetch<T>(
  fetcher: () => Promise<T>,
  enabled = true,
): UseFetchResult<T> {
  const [state, setState] = useState<FetchState<T>>({
    data: null,
    // Si arranca deshabilitado no hay nada cargando: evita un spinner eterno.
    isLoading: enabled,
    error: null,
  });
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    if (!enabled) return;

    // Si el usuario cambia de filtro rápido, la respuesta vieja puede llegar
    // después de la nueva. `cancelled` evita que pise el estado más reciente.
    let cancelled = false;

    // La regla set-state-in-effect apunta a efectos que sincronizan estado ya
    // disponible en render. Aquí el efecto arranca una petición asíncrona:
    // marcar "cargando" antes de lanzarla es justamente para lo que sirve.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    fetcher()
      .then((result) => {
        if (!cancelled)
          setState({ data: result, isLoading: false, error: null });
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            data: null,
            isLoading: false,
            error: getErrorMessage(err),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [fetcher, enabled, reloadKey]);

  return { ...state, refetch };
}
