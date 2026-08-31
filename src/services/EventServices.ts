import { api } from '@/config/axiosConfig';
import { toAppError } from '../lib/errors';
// import type { Pagination } from '../types/Pagination';
import type { CreateEvent, Event, UpdateEvent } from '../types/event';

export async function getProduct(id: string): Promise<Event> {
  try {
    const { data } = await api.get<Event>(`/products/${id}`);
    return data;
  } catch (error) {
    throw toAppError(error);
  }
}

export async function createEvent(dto: CreateEvent): Promise<Event> {
  try {
    const { data } = await api.post<Event>('/products', dto);
    return data;
  } catch (error) {
    throw toAppError(error);
  }
}

export async function updateProduct(
  id: string,
  dto: UpdateEvent,
): Promise<Event> {
  try {
    const { data } = await api.patch<Event>(`/products/${id}`, dto);
    return data;
  } catch (error) {
    throw toAppError(error);
  }
}

export async function deleteProduct(id: string): Promise<void> {
  try {
    await api.delete(`/products/${id}`);
  } catch (error) {
    throw toAppError(error);
  }
}
