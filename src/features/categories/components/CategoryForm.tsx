import { useState, type FormEvent } from 'react';
import type { Category, CreateCategory } from '@/types/category';

interface CategoryFormProps {
  /** Ausente = crear. Presente = editar (precarga los campos). */
  initialCategory?: Category;
  onSubmit: (dto: CreateCategory) => Promise<void>;
  onCancel?: () => void;
  isSubmitting?: boolean;
  error?: string | null;
}

// Un solo componente sirve para crear y editar: lo único que cambia es si
// recibe initialCategory y el texto del botón.
export function CategoryForm({
  initialCategory,
  onSubmit,
  onCancel,
  isSubmitting = false,
  error,
}: CategoryFormProps) {
  const isEditing = Boolean(initialCategory);

  // Inputs controlados: value + onChange. Solo con onChange el DOM sigue
  // siendo dueño del valor y React no lo puede leer.
  const [name, setName] = useState(initialCategory?.name ?? '');
  const [description, setDescription] = useState(
    initialCategory?.description ?? '',
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault(); // sin esto el navegador recarga y destruye el estado
    await onSubmit({
      name: name.trim(),
      // El backend acepta description opcional: no mandamos string vacío.
      description: description.trim() || undefined,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg bg-white p-6 shadow-sm"
      noValidate={false}
    >
      <h2 className="mb-6 text-xl font-semibold text-gray-800">
        {isEditing ? 'Editar categoría' : 'Nueva categoría'}
      </h2>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-600"
        >
          {error}
        </p>
      )}

      <label
        className="mb-1 block text-sm font-medium text-gray-700"
        htmlFor="category-name"
      >
        Nombre
      </label>
      <input
        id="category-name"
        type="text"
        required
        minLength={2}
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="mb-4 w-full rounded border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
      />

      <label
        className="mb-1 block text-sm font-medium text-gray-700"
        htmlFor="category-description"
      >
        Descripción <span className="text-gray-400">(opcional)</span>
      </label>
      <textarea
        id="category-description"
        rows={3}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="mb-6 w-full rounded border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
      />

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isSubmitting
            ? 'Guardando...'
            : isEditing
              ? 'Guardar cambios'
              : 'Crear categoría'}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded bg-gray-200 px-4 py-2 font-medium text-gray-800 hover:bg-gray-300 disabled:opacity-50"
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
