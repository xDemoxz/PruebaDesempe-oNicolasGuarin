import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Login from '@/features/login/pages/Login';

const mockLogin = vi.fn();
const mockNavigate = vi.fn();

vi.mock('@/context/authContext', () => ({
  useAuth: () => ({ login: mockLogin }),
}));

vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return { ...actual, useNavigate: () => mockNavigate };
});

// Cuerpo de bloque a propósito: con cuerpo de expresión el arrow devolvería el
// mock y Vitest lo tomaría como función de teardown, invocándolo tras el test.
beforeEach(() => {
  vi.clearAllMocks();
});

function renderLogin() {
  return render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>,
  );
}

describe('Login', () => {
  it('envía las credenciales escritas y redirige al home', async () => {
    mockLogin.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText('Correo'), 'admin@examen.com');
    await user.type(screen.getByLabelText('Contraseña'), 'Admin123!');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));

    await waitFor(() =>
      expect(mockLogin).toHaveBeenCalledWith('admin@examen.com', 'Admin123!'),
    );
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('muestra el error en pantalla cuando el login falla y no navega', async () => {
    mockLogin.mockRejectedValue(new Error('401'));
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText('Correo'), 'malo@examen.com');
    await user.type(screen.getByLabelText('Contraseña'), 'incorrecta');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(
      await screen.findByText('Correo o contraseña incorrectos.'),
    ).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('rehabilita el botón tras un fallo, gracias al finally', async () => {
    mockLogin.mockRejectedValue(new Error('401'));
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText('Correo'), 'malo@examen.com');
    await user.type(screen.getByLabelText('Contraseña'), 'incorrecta');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));

    await screen.findByText('Correo o contraseña incorrectos.');
    expect(screen.getByRole('button', { name: 'Ingresar' })).toBeEnabled();
  });
});
