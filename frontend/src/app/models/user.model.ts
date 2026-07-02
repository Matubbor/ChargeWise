export type UserRole = 'user' | 'admin';

export interface User {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole;
  isEmailVerified: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  name: string;
}

export interface AuthResponse {
  token?: string;
  user?: User;
  success?: boolean;
  emailSent?: boolean;
  code?: string;
  alreadyVerified?: boolean;
  emailMessageId?: string;
  message?: string;
}
