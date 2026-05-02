import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, StockMovement, AuditLog, Notification } from '@/data/types';
import { productService } from '@/services/product.service';
import { stockService } from '@/services/stock.service';
import { auditService } from '@/services/audit.service';
import { notificationService } from '@/services/notification.service';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface InventoryContextType {
  products: Product[];
  allProducts: Product[];
  stockMovements: StockMovement[];
  auditLogs: AuditLog[];
  notifications: Notification[];
  isLoading: boolean;
  isProcessing: boolean;
  hasMore: boolean;
  currentPage: number;
  totalProducts: number;
  addProduct: (product: Omit<Product, '_id' | 'status' | 'dateAdded' | 'lastUpdated'>) => Promise<void>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addStock: (productId: string, qty: number, note: string) => Promise<void>;
  removeStock: (productId: string, qty: number, note: string) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  refreshProducts: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  loadMoreProducts: () => Promise<void>;
}

const InventoryContext = createContext<InventoryContextType>({} as InventoryContextType);

export const useInventory = () => useContext(InventoryContext);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalProducts, setTotalProducts] = useState(0);

  const refreshAllProducts = async () => {
    try {
      const data = await productService.getAllNoPagination();
      setAllProducts(data.products);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load products');
    }
  };

  const refreshProducts = async (page = 1, append = false) => {
    try {
      const data = await productService.getAll(page, 30);
      if (append) {
        setProducts(prev => [...prev, ...data.products]);
      } else {
        setProducts(data.products);
      }
      setHasMore(data.pagination.hasMore);
      setCurrentPage(data.pagination.page);
      setTotalProducts(data.pagination.total);
      
      // Also refresh all products for dashboard/search
      await refreshAllProducts();
    } catch (error: any) {
      toast.error(error.message || 'Failed to load products');
    }
  };

  const loadMoreProducts = async () => {
    if (!hasMore || isLoading) return;
    setIsLoading(true);
    await refreshProducts(currentPage + 1, true);
    setIsLoading(false);
  };

  const refreshNotifications = async () => {
    try {
      const data = await notificationService.getAll();
      setNotifications(data);
    } catch (error: any) {
      console.error('Failed to load notifications:', error);
    }
  };

  const refreshStockMovements = async () => {
    try {
      const data = await stockService.getAllMovements(1, 20);
      setStockMovements(data.movements);
    } catch (error: any) {
      console.error('Failed to load stock movements:', error);
    }
  };

  const refreshAuditLogs = async () => {
    try {
      const data = await auditService.getAll(1, 20);
      setAuditLogs(data.logs);
    } catch (error: any) {
      console.error('Failed to load audit logs:', error);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      // Reset state on logout
      setProducts([]);
      setAllProducts([]);
      setStockMovements([]);
      setAuditLogs([]);
      setNotifications([]);
      return;
    }
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([
        refreshProducts(),
        refreshNotifications(),
        refreshStockMovements(),
        refreshAuditLogs(),
      ]);
      setIsLoading(false);
    };
    loadData();
  }, [isAuthenticated]);

  const addProduct = async (product: Omit<Product, '_id' | 'status' | 'dateAdded' | 'lastUpdated'>) => {
    setIsProcessing(true);
    try {
      await productService.create(product);
      await Promise.all([refreshProducts(), refreshNotifications(), refreshAuditLogs()]);
      toast.success('Product added successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to add product');
      throw error;
    } finally {
      setIsProcessing(false);
    }
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    setIsProcessing(true);
    try {
      await productService.update(id, updates);
      await Promise.all([refreshProducts(), refreshNotifications(), refreshAuditLogs()]);
      toast.success('Product updated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update product');
      throw error;
    } finally {
      setIsProcessing(false);
    }
  };

  const deleteProduct = async (id: string) => {
    setIsProcessing(true);
    try {
      await productService.delete(id);
      await refreshProducts();
      toast.success('Product deleted successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete product');
      throw error;
    } finally {
      setIsProcessing(false);
    }
  };

  const addStock = async (productId: string, qty: number, note: string) => {
    setIsProcessing(true);
    try {
      await stockService.addStock({ productId, quantity: qty, note });
      await Promise.all([
        refreshProducts(),
        refreshStockMovements(),
        refreshAuditLogs(),
        refreshNotifications(),
      ]);
    } catch (error: any) {
      toast.error(error.message || 'Failed to add stock');
      throw error;
    } finally {
      setIsProcessing(false);
    }
  };

  const removeStock = async (productId: string, qty: number, note: string) => {
    setIsProcessing(true);
    try {
      await stockService.removeStock({ productId, quantity: qty, note });
      await Promise.all([
        refreshProducts(),
        refreshStockMovements(),
        refreshAuditLogs(),
        refreshNotifications(),
      ]);
    } catch (error: any) {
      toast.error(error.message || 'Failed to remove stock');
      throw error;
    } finally {
      setIsProcessing(false);
    }
  };

  const markNotificationRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev => prev.map(n => (n._id === id ? { ...n, read: true } : n)));
    } catch (error: any) {
      toast.error(error.message || 'Failed to mark notification as read');
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (error: any) {
      toast.error(error.message || 'Failed to mark all notifications as read');
    }
  };

  return (
    <InventoryContext.Provider
      value={{
        products,
        allProducts,
        stockMovements,
        auditLogs,
        notifications,
        isLoading,
        isProcessing,
        hasMore,
        currentPage,
        totalProducts,
        addProduct,
        updateProduct,
        deleteProduct,
        addStock,
        removeStock,
        markNotificationRead,
        markAllNotificationsRead,
        refreshProducts,
        refreshNotifications,
        loadMoreProducts,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
}
