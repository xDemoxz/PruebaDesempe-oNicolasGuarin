import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CategoriesPage from '@/features/categories/pages/CategoriesPage';
import { getCategories } from '@/features/categories/services/categoryService';
import { ApiError } from '@/lib/errors';
import type { Category } from '@/types/category';

vi.mock('@/features/categories/services/categoryService', () => ({
  getCategories: vi.fn(),
  deleteCategory: vi.fn(),
  createCategory: vi.fn(),
  updateCategory: vi.fn(),
  getCategory: vi.fn(),
}));

// El rol se inyecta por test para comprobar que los controles de admin
// solo aparecen para admin.
let mockRole: 'admin' | 'user' | null = null;
vi.mock('@/context/authContext', () => ({
  useAuth: () => ({ role: mockRole, user: mockRole ? { name: 'Test' } : null }),
}));

const mockedGetCategories = vi.mocked(getCategories);

const categories: Category[] = [
  {
    id: 'cat-1',
    name: 'Conciertos',
    description: 'Música en vivo',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

function renderPage() {
  return render(
    <MemoryRouter>
      <CategoriesPage />
    </MemoryRouter>,
  );
}

// Cuerpo de bloque a propósito: un arrow de expresión devolvería el mock y
// Vitest lo trataría como función de teardown, invocándolo tras el test.
beforeEach(() => {
  vi.clearAllMocks();
  mockRole = null;
});

describe('CategoriesPage', () => {
  it('muestra las categorías que devuelve la API', async () => {
    mockedGetCategories.mockResolvedValue(categories);
    renderPage();

    expect(screen.getByText('Cargando categorías...')).toBeInTheDocument();
    expect(await screen.findByText('Conciertos')).toBeInTheDocument();
    expect(screen.getByText('Música en vivo')).toBeInTheDocument();
  });

  it('oculta las acciones de administración a un visitante', async () => {
    mockedGetCategories.mockResolvedValue(categories);
    renderPage();

    await screen.findByText('Conciertos');
    expect(screen.queryByText('Nueva categoría')).not.toBeInTheDocument();
    expect(screen.queryByText('Editar')).not.toBeInTheDocument();
    expect(screen.queryByText('Eliminar')).not.toBeInTheDocument();
  });

  it('muestra las acciones de administración cuando el rol es admin', async () => {
    mockRole = 'admin';
    mockedGetCategories.mockResolvedValue(categories);
    renderPage();

    await screen.findByText('Conciertos');
    expect(screen.getByText('Nueva categoría')).toBeInTheDocument();
    expect(screen.getByText('Editar')).toBeInTheDocument();
    expect(screen.getByText('Eliminar')).toBeInTheDocument();
  });

  it('muestra el mensaje del servidor cuando la petición falla', async () => {
    mockedGetCategories.mockRejectedValue(new ApiError('No autorizado', 401));
    renderPage();

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('No autorizado'),
    );
  });

  it('avisa cuando no hay categorías en vez de dejar la pantalla vacía', async () => {
    mockedGetCategories.mockResolvedValue([]);
    renderPage();

    expect(
      await screen.findByText('Todavía no hay categorías.'),
    ).toBeInTheDocument();
  });
});
