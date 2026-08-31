import { Link } from 'react-router-dom';
import { SafeImage } from '@/components/SafeImage';
import type { Event } from '../types/event';

interface EventCardProps {
  event: Event;
  isFavorite?: boolean;
  onToggleFavorite?: (event: Event) => void;
}

export function EventCard({
  event,
  isFavorite,
  onToggleFavorite,
}: EventCardProps) {
  return (
    <article className="overflow-hidden rounded-lg bg-white shadow-sm transition hover:shadow-md">
      <Link to={`/events/${event.id}`}>
        <SafeImage
          src={event.images?.[0]?.url}
          alt={event.name}
          className="h-40 w-full object-cover"
        />
      </Link>

      <div className="p-4">
        <Link to={`/events/${event.id}`}>
          <h3 className="font-medium text-gray-800 hover:text-blue-600">
            {event.name}
          </h3>
        </Link>

        <div className="mt-3 flex items-center justify-between">
          <span className="font-semibold text-gray-900">
            ${event.price.toLocaleString('es-CO')}
          </span>

          {onToggleFavorite && (
            <button
              onClick={() => onToggleFavorite(event)}
              aria-label={
                isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'
              }
              className="text-xl leading-none transition hover:scale-110"
            >
              {isFavorite ? '★' : '☆'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
