import { api } from '@/lib/api';
import { Product } from '@/data/types';

export const productService = {
  getAll: (page = 1, limit = 30) => 
    api.get<{
      products: Product[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasMore: boolean;
      };
    }>(`/products?page=${page}&limit=${limit}`),
  
  getAllNoPagination: () => 
    api.get<{ products: Product[] }>('/products/all'),
  
  getById: (id: string) => api.get<Product>(`/products/${id}`),
  
  create: (data: Omit<Product, 'id' | 'status' | 'dateAdded' | 'lastUpdated'>) =>
    api.post<Product>('/products', data),
  
  update: (id: string, data: Partial<Product>) =>
    api.put<Product>(`/products/${id}`, data),
  
  delete: (id: string) => api.delete<{ message: string }>(`/products/${id}`),

  import: (products: any[]) =>
    api.post<{
      message: string;
      results: {
        total: number;
        created: number;
        updated: number;
        failed: number;
        details: {
          success: Array<{ partNumber: string; name: string }>;
          updated: Array<{ partNumber: string; name: string }>;
          failed: Array<{ partNumber: string; name: string; error: string }>;
        };
      };
    }>('/products/import', { products }),
};
