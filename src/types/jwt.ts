import type { UserRol } from '../types/user';

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRol;
  iat: number; // segundos Unix, NO Date ni string
  exp: number;
}
