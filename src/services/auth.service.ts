import { api } from '@/lib/api';

export interface AuthUser {
  _id: string;
  username: string;
  role: 'super_admin' | 'admin';
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface SignupRequest {
  username: string;
  password: string;
  role?: 'super_admin' | 'admin';
}

export const authService = {
  login: (data: LoginRequest) => api.post<AuthUser>('/auth/login', data),
  
  signup: (data: SignupRequest) => api.post<AuthUser>('/auth/signup', data),
  
  logout: () => api.post<{ message: string }>('/auth/logout'),
  
  getProfile: () => api.get<AuthUser>('/auth/profile'),
  
  refreshToken: () => api.post<{ message: string }>('/auth/refresh-token'),
};
