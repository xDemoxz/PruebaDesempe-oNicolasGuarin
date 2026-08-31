import { useCallback } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useFetch } from '@/hooks/useFetch';
import { getCategory } from '@/features/categories/services/categoryService';
import { useCategoryMutations } from '@/features/categories/hooks/useCategories';
import { CategoryForm } from '@/features/categories/components/CategoryForm';
import type { Category, CreateCategory } from '@/types/category';

// Una sola page cubre crear y editar. La diferencia la marca la ruta:
//   /categories/new       -> sin :id  -> crear
//   /categories/:id/edit  -> con :id  -> editar (precarga la categoría)
// Ambas van montadas detrás de <ProtectedRoute requiredRole="admin">.
export default function CategoryFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const fetcher = useCallback(() => getCategory(id!), [id]);
  const {
    data: category,
    isLoading,
    error: loadError,
  } = useFetch<Category>(fetcher, isEditing);

  const { create, update, isSubmitting, error } = useCategoryMutations();

  async function handleSubmit(dto: CreateCategory) {
    try {
      if (isEditing && id) {
        await update(id, dto);
        navigate(`/categories/${id}`);
      } else {
        const created = await create(dto);
        navigate(`/categories/${created.id}`);
      }
    } catch {
      // El mensaje ya quedó en `error`; nos quedamos en el formulario.
    }
  }

  if (isEditing && isLoading) {
    return (
      <p className="py-12 text-center text-gray-500">Cargando categoría...</p>
    );
  }

  if (isEditing && (loadError || !category)) {
    return (
      <div className="py-12 text-center">
        <p
          role="alert"
          className="mb-4 inline-block rounded bg-red-50 px-3 py-2 text-sm text-red-600"
        >
          {loadError ?? 'No se encontró la categoría.'}
        </p>
        <p>
          <Link to="/categories" className="text-blue-600 hover:underline">
            Volver a categorías
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <CategoryForm
        initialCategory={category ?? undefined}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/categories')}
        isSubmitting={isSubmitting}
        error={error}
      />
    </div>
  );
}
