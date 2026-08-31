// Formateo para la UI. Vive en utils y no en los componentes para que el
// formato sea uno solo en toda la app y se pueda testear aparte.

const LOCALE = 'es-CO';

/** Las fechas llegan como string ISO (JSON no tiene tipo fecha). */
export function formatEventDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Fecha no disponible';

  return date.toLocaleDateString(LOCALE, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatPrice(price: number): string {
  if (price === 0) return 'Gratis';
  return price.toLocaleString(LOCALE, {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  });
}

/**
 * El input datetime-local entrega "2026-03-01T20:00" (sin zona) y el backend
 * espera ISO completo. Y al revés para precargar el formulario en edición.
 */
export function isoToDateTimeLocal(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function dateTimeLocalToIso(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toISOString();
}
