import { api } from '@/lib/api';
import { StockMovement } from '@/data/types';

export interface AddStockRequest {
  productId: string;
  quantity: number;
  note?: string;
}

export interface RemoveStockRequest {
  productId: string;
  quantity: number;
  note?: string;
}

export interface StockPaginatedResponse {
  movements: StockMovement[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

export const stockService = {
  addStock: (data: AddStockRequest) => api.post('/stock/add', data),

  removeStock: (data: RemoveStockRequest) => api.post('/stock/remove', data),

  getAllMovements: (page = 1, limit = 20) =>
    api.get<StockPaginatedResponse>(`/stock/movements?page=${page}&limit=${limit}`),

  getMovementsByProduct: (productId: string, page = 1, limit = 20) =>
    api.get<StockPaginatedResponse>(`/stock/movements/${productId}?page=${page}&limit=${limit}`),
};
