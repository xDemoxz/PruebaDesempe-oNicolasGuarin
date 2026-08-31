import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { useEvent, useEventMutations } from '@/features/events/hooks/useEvents';
import { EventForm } from '@/features/events/components/EventForm';
import type { CreateEvent, UpdateEvent } from '@/types/event';

// Cubre las tres entradas al formulario, todas detrás de requiredRole="admin":
//   /events/new                     -> crear, con selector de categoría
//   /events/new?categoryId=xxx      -> crear desde una categoría, ya fijada
//   /events/:id/edit                -> editar
export default function EventFormPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const isEditing = Boolean(id);
  // El query param es lo que permite reutilizar el mismo formulario desde el
  // detalle de una categoría sin duplicar componente.
  const lockedCategoryId = searchParams.get('categoryId') ?? undefined;

  const { event, isLoading, error: loadError } = useEvent(id);
  const { create, update, isSubmitting, error } = useEventMutations();

  async function handleSubmit(dto: CreateEvent) {
    try {
      if (isEditing && id) {
        // PATCH acepta el objeto completo; enviamos images siempre como arreglo.
        const updateDto: UpdateEvent = { ...dto, images: dto.images ?? [] };
        await update(id, updateDto);
        navigate(`/events/${id}`);
      } else {
        const created = await create(dto);
        navigate(`/events/${created.id}`);
      }
    } catch {
      // El mensaje ya quedó en `error`; nos quedamos en el formulario.
    }
  }

  if (isEditing && isLoading) {
    return (
      <p className="py-12 text-center text-gray-500">Cargando evento...</p>
    );
  }

  if (isEditing && (loadError || !event)) {
    return (
      <div className="py-12 text-center">
        <p
          role="alert"
          className="mb-4 inline-block rounded bg-red-50 px-3 py-2 text-sm text-red-600"
        >
          {loadError ?? 'No se encontró el evento.'}
        </p>
        <p>
          <Link to="/events" className="text-blue-600 hover:underline">
            Volver a eventos
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <EventForm
        initialEvent={event ?? undefined}
        lockedCategoryId={isEditing ? undefined : lockedCategoryId}
        onSubmit={handleSubmit}
        onCancel={() => navigate(isEditing && id ? `/events/${id}` : '/events')}
        isSubmitting={isSubmitting}
        error={error}
      />
    </div>
  );
}
