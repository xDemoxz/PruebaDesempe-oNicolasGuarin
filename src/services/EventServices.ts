import { api } from '@/config/axiosConfig';
import { toAppError } from '@/lib/errors';
import type { CreateEvent, Event, UpdateEvent } from '@/types/event';

// GET /events es público y NO pagina: devuelve el arreglo completo.
// La búsqueda y el filtro por categoría se resuelven en el cliente para no
// depender de query params que el backend puede rechazar (ValidationPipe).
export async function getEvents(): Promise<Event[]> {
  try {
    const { data } = await api.get<Event[]>('/events');
    return data;
  } catch (error) {
    throw toAppError(error);
  }
}

export async function getEvent(id: string): Promise<Event> {
  try {
    const { data } = await api.get<Event>(`/events/${id}`);
    return data;
  } catch (error) {
    throw toAppError(error);
  }
}

export async function createEvent(dto: CreateEvent): Promise<Event> {
  try {
    const { data } = await api.post<Event>('/events', dto);
    return data;
  } catch (error) {
    throw toAppError(error);
  }
}

export async function updateEvent(
  id: string,
  dto: UpdateEvent,
): Promise<Event> {
  try {
    const { data } = await api.patch<Event>(`/events/${id}`, dto);
    return data;
  } catch (error) {
    throw toAppError(error);
  }
}

export async function deleteEvent(id: string): Promise<void> {
  try {
    await api.delete(`/events/${id}`);
  } catch (error) {
    throw toAppError(error);
  }
}
