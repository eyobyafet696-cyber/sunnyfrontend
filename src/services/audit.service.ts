import { api } from '@/lib/api';
import { AuditLog } from '@/data/types';

export interface AuditPaginatedResponse {
  logs: AuditLog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

export interface DeletedProduct {
  productId: string;
  productName: string;
  deletedBy: string;
  deletedAt: string;
}

export const auditService = {
  getAll: (page = 1, limit = 20) =>
    api.get<AuditPaginatedResponse>(`/audit?page=${page}&limit=${limit}`),

  getByProduct: (productId: string, page = 1, limit = 20) =>
    api.get<AuditPaginatedResponse>(`/audit/${productId}?page=${page}&limit=${limit}`),

  getDeletedProducts: () =>
    api.get<DeletedProduct[]>('/audit/deleted-products'),

  deleteDeletedProduct: (productId: string) =>
    api.delete(`/audit/deleted-products/${productId}`),
};
