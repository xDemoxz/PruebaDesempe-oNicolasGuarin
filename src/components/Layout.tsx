import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/authContext';
import { ErrorBoundary } from './ErrorBoundary';

const linkClass = 'text-sm text-gray-600 hover:text-blue-600';

interface LocationState {
  forbidden?: boolean;
}

export function Layout() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // ProtectedRoute nos manda aquí con forbidden:true cuando un "user" intenta
  // entrar por URL directa a una ruta de admin: así el rebote no es silencioso.
  const forbidden = (location.state as LocationState | null)?.forbidden;

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <nav className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-4">
          <Link to="/" className="font-semibold text-gray-800">
            PlanCity
          </Link>
          <Link to="/categories" className={linkClass}>
            Categorías
          </Link>
          {/* Favoritos solo tiene sentido con sesión */}
          {user && (
            <Link to="/favorites" className={linkClass}>
              Favoritos
            </Link>
          )}

          <div className="ml-auto flex items-center gap-4">
            {user ? (
              <>
                <span className="text-sm text-gray-500">
                  {user.name} ({role})
                </span>
                <button
                  onClick={handleLogout}
                  className="rounded bg-gray-800 px-3 py-1.5 text-sm font-medium text-white hover:bg-gray-900"
                >
                  Salir
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className={linkClass}>
                  Iniciar sesión
                </Link>
                <Link
                  to="/register"
                  className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {forbidden && (
          <p
            role="alert"
            className="mb-6 rounded bg-amber-50 px-3 py-2 text-sm text-amber-700"
          >
            No tienes permisos para acceder a esa sección. Solo un administrador
            puede gestionar categorías y eventos.
          </p>
        )}

        {/* Un error de renderizado en la página no debe tumbar la navegación */}
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
    </div>
  );
}
