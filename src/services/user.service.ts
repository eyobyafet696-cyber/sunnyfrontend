import { api } from '@/lib/api';

export interface User {
  _id: string;
  username: string;
  role: 'super_admin' | 'admin';
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  username: string;
  password: string;
  role?: 'super_admin' | 'admin';
}

export const userService = {
  getAll: () => api.get<User[]>('/users'),
  
  create: (data: CreateUserRequest) => api.post<User>('/users', data),
  
  delete: (id: string) => api.delete<{ message: string }>(`/users/${id}`),
};
