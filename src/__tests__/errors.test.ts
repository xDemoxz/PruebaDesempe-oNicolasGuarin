import { describe, it, expect } from 'vitest';
import { AxiosError, AxiosHeaders } from 'axios';
import {
  ApiError,
  NetworkError,
  getErrorMessage,
  toAppError,
} from '@/lib/errors';

// Fabrica un AxiosError como el que produce axios en runtime.
function axiosErrorWith(status: number, message: unknown): AxiosError {
  const error = new AxiosError('Request failed');
  error.response = {
    status,
    statusText: '',
    data: { message },
    headers: new AxiosHeaders(),
    config: { headers: new AxiosHeaders() },
  };
  return error;
}

describe('toAppError', () => {
  it('convierte una respuesta sin conexión en NetworkError', () => {
    const error = toAppError(new AxiosError('Network Error')); // sin response
    expect(error).toBeInstanceOf(NetworkError);
    expect(error.message).toBe('No se pudo conectar con el servidor');
  });

  it('conserva el status en un ApiError', () => {
    const error = toAppError(axiosErrorWith(403, 'Forbidden resource'));
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(403);
    expect((error as ApiError).isAuth).toBe(true);
    expect((error as ApiError).isValidation).toBe(false);
  });

  it('une el array de mensajes que devuelve class-validator', () => {
    const error = toAppError(
      axiosErrorWith(400, [
        'name should not be empty',
        'name must be a string',
      ]),
    );
    expect(error.message).toBe(
      'name should not be empty. name must be a string',
    );
    expect((error as ApiError).isValidation).toBe(true);
  });

  it('cae a un mensaje por status cuando el backend no manda uno', () => {
    expect(getErrorMessage(axiosErrorWith(409, undefined))).toBe('Error 409');
  });

  it('no vuelve a envolver un error ya convertido', () => {
    const original = new ApiError('ya convertido', 404);
    expect(toAppError(original)).toBe(original);
  });
});
