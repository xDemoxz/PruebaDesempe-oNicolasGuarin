import { Link } from 'react-router-dom';
import { useAuth } from '@/context/authContext';

// Home PÚBLICA: un visitante sin sesión debe poder entrar y navegar.
// PENDIENTE: aquí va el listado de eventos con búsqueda y filtro por categoría.
export function HomePage() {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-800">
        {user ? `Bienvenido, ${user.name}` : 'Descubre eventos en tu ciudad'}
      </h1>
      <p className="mt-2 text-gray-600">
        Explora conciertos, talleres y actividades locales por categoría.
      </p>

      <Link
        to="/categories"
        className="mt-6 inline-block rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        Ver categorías
      </Link>
    </div>
  );
}
