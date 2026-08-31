import type { EventImage } from './eventImage';
export interface Event {
  id: string;
  name: string;
  description: string | null;
  date: string;
  location: string;
  price: number;
  capacity: number;
  categoryId: string;
  images: EventImage[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateEvent {
  name: string;
  description?: string;
  date: string;
  location: string;
  price: number;
  capacity: number;
  categoryId: string;
  images?: string[];
}
export interface UpdateEvent {
  name: string;
  description?: string;
  date: string;
  location: string;
  price: number;
  capacity: number;
  categoryId: string;
  images: string[];
}
