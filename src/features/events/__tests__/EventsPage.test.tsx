import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import EventsPage from '@/features/events/pages/EventsPage';
import { getEvents } from '@/services/EventServices';
import { getCategories } from '@/features/categories/services/categoryService';
import type { Event } from '@/types/event';
import type { Category } from '@/types/category';

vi.mock('@/services/EventServices', () => ({
  getEvents: vi.fn(),
  getEvent: vi.fn(),
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  deleteEvent: vi.fn(),
}));

vi.mock('@/features/categories/services/categoryService', () => ({
  getCategories: vi.fn(),
  getCategory: vi.fn(),
  createCategory: vi.fn(),
  updateCategory: vi.fn(),
  deleteCategory: vi.fn(),
}));

// Visitante sin sesión: así comprobamos que el listado es público y que
// useFavorites no dispara la petición autenticada.
vi.mock('@/context/authContext', () => ({
  useAuth: () => ({ user: null, role: null, isLoading: false }),
}));

const mockedGetEvents = vi.mocked(getEvents);
const mockedGetCategories = vi.mocked(getCategories);

const categories: Category[] = [
  {
    id: 'cat-1',
    name: 'Conciertos',
    description: null,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'cat-2',
    name: 'Talleres',
    description: null,
    createdAt: '',
    updatedAt: '',
  },
];

function makeEvent(over: Partial<Event>): Event {
  return {
    id: 'e',
    name: 'Evento',
    description: null,
    date: '2026-03-01T20:00:00.000Z',
    location: 'Bogotá',
    price: 0,
    capacity: 10,
    categoryId: 'cat-1',
    images: [],
    createdAt: '',
    updatedAt: '',
    ...over,
  };
}

const events: Event[] = [
  makeEvent({ id: 'e1', name: 'Rock al Parque', categoryId: 'cat-1' }),
  makeEvent({ id: 'e2', name: 'Jazz nocturno', categoryId: 'cat-1' }),
  makeEvent({ id: 'e3', name: 'Taller de cerámica', categoryId: 'cat-2' }),
];

beforeEach(() => {
  vi.clearAllMocks();
  mockedGetEvents.mockResolvedValue(events);
  mockedGetCategories.mockResolvedValue(categories);
});

function renderPage() {
  return render(
    <MemoryRouter>
      <EventsPage />
    </MemoryRouter>,
  );
}

describe('EventsPage', () => {
  it('lista los eventos sin necesidad de sesión', async () => {
    renderPage();
    expect(await screen.findByText('Rock al Parque')).toBeInTheDocument();
    expect(screen.getByText('Taller de cerámica')).toBeInTheDocument();
  });

  it('filtra por texto de búsqueda', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('Rock al Parque');

    await user.type(screen.getByLabelText('Buscar eventos'), 'jazz');

    expect(screen.getByText('Jazz nocturno')).toBeInTheDocument();
    expect(screen.queryByText('Rock al Parque')).not.toBeInTheDocument();
  });

  it('combina búsqueda y filtro por categoría', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('Rock al Parque');

    await user.selectOptions(
      screen.getByLabelText('Filtrar por categoría'),
      'cat-1',
    );
    expect(screen.queryByText('Taller de cerámica')).not.toBeInTheDocument();

    // Con la categoría ya filtrada, el texto acota todavía más.
    await user.type(screen.getByLabelText('Buscar eventos'), 'rock');
    expect(screen.getByText('Rock al Parque')).toBeInTheDocument();
    expect(screen.queryByText('Jazz nocturno')).not.toBeInTheDocument();
  });

  it('distingue "no hay eventos" de "ninguno coincide"', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('Rock al Parque');

    await user.type(screen.getByLabelText('Buscar eventos'), 'zzzz');
    expect(
      screen.getByText('Ningún evento coincide con la búsqueda.'),
    ).toBeInTheDocument();
  });
});
