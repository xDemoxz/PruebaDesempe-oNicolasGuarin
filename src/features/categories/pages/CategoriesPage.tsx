import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/authContext';
import {
  useCategories,
  useCategoryMutations,
} from '@/features/categories/hooks/useCategories';

// Listado PÚBLICO de categorías. Los controles de administración solo se
// renderizan para admin, pero eso es UX: el backend vuelve a validar el rol.
export default function CategoriesPage() {
  const { role } = useAuth();
  const isAdmin = role === 'admin';

  const { categories, isLoading, error, refetch } = useCategories();
  const { remove, isSubmitting, error: mutationError } = useCategoryMutations();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`¿Eliminar la categoría "${name}"?`)) return;
    setDeletingId(id);
    try {
      await remove(id);
      refetch();
    } catch {
      // useCategoryMutations ya expone el mensaje en mutationError
    } finally {
      setDeletingId(null);
    }
  }

  if (isLoading) {
    return (
      <p className="py-12 text-center text-gray-500">Cargando categorías...</p>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-800">Categorías</h1>

        {isAdmin && (
          <Link
            to="/categories/new"
            className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Nueva categoría
          </Link>
        )}
      </div>

      {(error || mutationError) && (
        <p
          role="alert"
          className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-600"
        >
          {error ?? mutationError}
        </p>
      )}

      {categories.length === 0 && !error ? (
        <p className="py-12 text-center text-gray-500">
          Todavía no hay categorías.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <li
              key={category.id}
              className="rounded-lg bg-white p-4 shadow-sm transition hover:shadow-md"
            >
              <Link to={`/categories/${category.id}`}>
                <h2 className="font-medium text-gray-800 hover:text-blue-600">
                  {category.name}
                </h2>
              </Link>

              <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                {category.description ?? 'Sin descripción'}
              </p>

              {isAdmin && (
                <div className="mt-4 flex gap-3 text-sm">
                  <Link
                    to={`/categories/${category.id}/edit`}
                    className="text-blue-600 hover:underline"
                  >
                    Editar
                  </Link>
                  <button
                    onClick={() => handleDelete(category.id, category.name)}
                    disabled={isSubmitting && deletingId === category.id}
                    className="text-red-600 hover:underline disabled:opacity-50"
                  >
                    {isSubmitting && deletingId === category.id
                      ? 'Eliminando...'
                      : 'Eliminar'}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
