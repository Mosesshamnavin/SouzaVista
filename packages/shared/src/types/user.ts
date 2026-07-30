import { UserRole } from '../enums';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  created_at: Date;
}

/** User row from DB (includes password_hash — never send to client) */
export interface UserRow extends User {
  password_hash: string;
}

/** Public-safe user profile (no password_hash) */
export type PublicUser = Omit<User, 'role'> & { role: UserRole };
