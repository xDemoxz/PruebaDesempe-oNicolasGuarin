export type UserRol = 'admin' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRol;
  createAt: string;
}
