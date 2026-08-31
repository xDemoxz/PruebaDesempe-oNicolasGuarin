import type { User } from './user.ts';

export interface AuthResponse {
  accessToken: string;
  user: User;
}
