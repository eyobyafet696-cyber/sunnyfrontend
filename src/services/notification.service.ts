import { api } from '@/lib/api';
import { Notification } from '@/data/types';

export const notificationService = {
  getAll: () => api.get<Notification[]>('/notifications'),
  
  markAsRead: (id: string) => api.patch<Notification>(`/notifications/${id}/read`),
  
  markAllAsRead: () => api.patch<{ message: string }>('/notifications/read-all'),
  
  delete: (id: string) => api.delete<{ message: string }>(`/notifications/${id}`),
};
