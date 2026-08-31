import { api } from '@/config/axiosConfig';
import { toAppError } from '@/lib/errors';
import type {
  Category,
  CreateCategory,
  UpdateCategory,
} from '@/types/category';

// Capa de servicios: no conoce React. Recibe argumentos, devuelve datos y
// lanza errores ya tipados (ApiError / NetworkError) para que la UI decida.

// GET /categories es público: la API no pagina, devuelve el arreglo directo.
export async function getCategories(): Promise<Category[]> {
  try {
    const { data } = await api.get<Category[]>('/categories');
    return data;
  } catch (error) {
    throw toAppError(error);
  }
}

export async function getCategory(id: string): Promise<Category> {
  try {
    const { data } = await api.get<Category>(`/categories/${id}`);
    return data;
  } catch (error) {
    throw toAppError(error);
  }
}

// POST/PATCH/DELETE exigen rol admin en el backend. El guard del frontend es
// solo UX: si un "user" fuerza la llamada, el servidor responde 403 y el
// mensaje llega a la UI a través de ApiError.
export async function createCategory(dto: CreateCategory): Promise<Category> {
  try {
    const { data } = await api.post<Category>('/categories', dto);
    return data;
  } catch (error) {
    throw toAppError(error);
  }
}

export async function updateCategory(
  id: string,
  dto: UpdateCategory,
): Promise<Category> {
  try {
    const { data } = await api.patch<Category>(`/categories/${id}`, dto);
    return data;
  } catch (error) {
    throw toAppError(error);
  }
}

export async function deleteCategory(id: string): Promise<void> {
  try {
    await api.delete(`/categories/${id}`);
  } catch (error) {
    throw toAppError(error);
  }
}
