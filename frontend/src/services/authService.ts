import { api } from './api';
import { AuthUser, Role } from '../types';

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export const registerRequest = async (
  email: string,
  password: string,
  role: Role
): Promise<AuthResponse> => {
  const res = await api.post<AuthResponse>('/auth/register', { email, password, role });
  return res.data;
};

export const loginRequest = async (email: string, password: string): Promise<AuthResponse> => {
  const res = await api.post<AuthResponse>('/auth/login', { email, password });
  return res.data;
};
