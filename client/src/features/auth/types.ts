export type Role = 'user' | 'host';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  emailVerified: boolean;
  authProvider: 'password' | 'google' | 'facebook';
}

export interface AuthSession {
  accessToken: string;
  user: AuthUser;
}
