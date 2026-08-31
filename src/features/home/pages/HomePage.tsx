import { useAuth } from '@/context/authContext';

export function HomePage() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div>Cargando...</div>;
  if (!user) return <div>No autenticado</div>;

  return <h1>Bienvenido {user.name}</h1>;
}
