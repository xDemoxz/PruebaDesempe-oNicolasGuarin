import { useState, type FormEvent } from 'react';
import { useCategories } from '@/features/categories/hooks/useCategories';
import { dateTimeLocalToIso, isoToDateTimeLocal } from '@/utils/format';
import type { CreateEvent, Event } from '@/types/event';

interface EventFormProps {
  /** Ausente = crear. Presente = editar. */
  initialEvent?: Event;
  /** Presente = la categoría viene fijada por la ruta y se oculta el selector. */
  lockedCategoryId?: string;
  onSubmit: (dto: CreateEvent) => Promise<void>;
  onCancel?: () => void;
  isSubmitting?: boolean;
  error?: string | null;
}

// Un solo componente cubre los tres usos: crear suelto, crear desde una
// categoría (con la categoría ya elegida) y editar.
export function EventForm({
  initialEvent,
  lockedCategoryId,
  onSubmit,
  onCancel,
  isSubmitting = false,
  error,
}: EventFormProps) {
  const isEditing = Boolean(initialEvent);
  const { categories, isLoading: isLoadingCategories } = useCategories();

  const [name, setName] = useState(initialEvent?.name ?? '');
  const [description, setDescription] = useState(
    initialEvent?.description ?? '',
  );
  const [date, setDate] = useState(
    initialEvent ? isoToDateTimeLocal(initialEvent.date) : '',
  );
  const [location, setLocation] = useState(initialEvent?.location ?? '');
  const [price, setPrice] = useState(String(initialEvent?.price ?? 0));
  const [capacity, setCapacity] = useState(String(initialEvent?.capacity ?? 0));
  const [categoryId, setCategoryId] = useState(
    lockedCategoryId ?? initialEvent?.categoryId ?? '',
  );
  // Las imágenes se envían como URLs; el backend devuelve objetos EventImage.
  const [images, setImages] = useState(
    initialEvent?.images?.map((image) => image.url).join('\n') ?? '',
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault(); // sin esto el navegador recarga y pierde el estado
    await onSubmit({
      name: name.trim(),
      description: description.trim() || undefined,
      date: dateTimeLocalToIso(date),
      location: location.trim(),
      price: Number(price),
      capacity: Number(capacity),
      categoryId,
      images: images
        .split('\n')
        .map((url) => url.trim())
        .filter(Boolean),
    });
  }

  const inputClass =
    'mb-4 w-full rounded border border-gray-300 px-3 py-2 outline-none focus:border-blue-500';
  const labelClass = 'mb-1 block text-sm font-medium text-gray-700';

  return (
    <form onSubmit={handleSubmit} className="rounded-lg bg-white p-6 shadow-sm">
      <h2 className="mb-6 text-xl font-semibold text-gray-800">
        {isEditing ? 'Editar evento' : 'Nuevo evento'}
      </h2>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-600"
        >
          {error}
        </p>
      )}

      <label className={labelClass} htmlFor="event-name">
        Nombre
      </label>
      <input
        id="event-name"
        type="text"
        required
        minLength={2}
        value={name}
        onChange={(e) => setName(e.target.value)}
        className={inputClass}
      />

      <label className={labelClass} htmlFor="event-description">
        Descripción <span className="text-gray-400">(opcional)</span>
      </label>
      <textarea
        id="event-description"
        rows={3}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className={inputClass}
      />

      {/* Cuando la ruta trae la categoría (llegamos desde su detalle) no tiene
          sentido volver a pedirla: se oculta el selector. */}
      {!lockedCategoryId && (
        <>
          <label className={labelClass} htmlFor="event-category">
            Categoría
          </label>
          <select
            id="event-category"
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            disabled={isLoadingCategories}
            className={inputClass}
          >
            <option value="">
              {isLoadingCategories ? 'Cargando...' : 'Selecciona una categoría'}
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </>
      )}

      <label className={labelClass} htmlFor="event-date">
        Fecha y hora
      </label>
      <input
        id="event-date"
        type="datetime-local"
        required
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className={inputClass}
      />

      <label className={labelClass} htmlFor="event-location">
        Lugar
      </label>
      <input
        id="event-location"
        type="text"
        required
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        className={inputClass}
      />

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="event-price">
            Precio (COP)
          </label>
          <input
            id="event-price"
            type="number"
            required
            min={0}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="event-capacity">
            Cupos
          </label>
          <input
            id="event-capacity"
            type="number"
            required
            min={1}
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <label className={labelClass} htmlFor="event-images">
        Imágenes <span className="text-gray-400">(una URL por línea)</span>
      </label>
      <textarea
        id="event-images"
        rows={3}
        value={images}
        onChange={(e) => setImages(e.target.value)}
        placeholder="https://ejemplo.com/foto.jpg"
        className={`${inputClass} mb-6`}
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
              : 'Crear evento'}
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
