import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '@/context/authContext';
import type { UserRol } from '@/types/user';

interface ProtectedRouteProps {
  children: ReactNode;
  /** Si se indica, además de sesión se exige exactamente este rol. */
  requiredRole?: UserRol;
}

// El orden de las comprobaciones es todo el punto de este componente.
export function ProtectedRoute({
  children,
  requiredRole,
}: ProtectedRouteProps) {
  const { user, role, isLoading } = useAuth();
  const location = useLocation();

  // 1. Mientras no sepamos si hay sesión, no decidimos nada.
  //    Comprobar !user antes que isLoading provoca el bug clásico:
  //    recargar estando logueado te expulsa al login.
  if (isLoading) {
    return <p className="p-8 text-center text-gray-500">Cargando sesión...</p>;
  }

  // 2. Autenticación. `replace` deja la ruta bloqueada fuera del historial,
  //    para que el botón Atrás no vuelva a entrar.
  //    Guardamos el origen para volver ahí después del login.
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // 3. Autorización por rol. Redirección real, no solo ocultar el botón:
  //    entrar por URL directa también rebota. El `state` permite que el
  //    layout muestre el motivo en vez de un rebote silencioso.
  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/" replace state={{ forbidden: true }} />;
  }

  // Ojo: esto es UX, no seguridad. El backend valida el rol otra vez.
  return <>{children}</>;
}
