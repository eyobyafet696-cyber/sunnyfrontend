import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { InventoryProvider, useInventory } from "@/contexts/InventoryContext";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import DashboardPage from "@/pages/DashboardPage";
import InventoryPage from "@/pages/InventoryPage";
import ProductFormPage from "@/pages/ProductFormPage";
import ProductDetailPage from "@/pages/ProductDetailPage";
import AlertsPage from "@/pages/AlertsPage";
import ExportPage from "@/pages/ExportPage";
import AdminPage from "@/pages/AdminPage";
import DeletedProductsPage from "@/pages/DeletedProductsPage";
import LoginPage from "@/pages/LoginPage";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

function InventoryLoadingOverlay() {
  const { isProcessing } = useInventory();
  return <LoadingOverlay isLoading={isProcessing} />;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <InventoryProvider>
          <InventoryLoadingOverlay />
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route element={<ProtectedRoute />}>
                  <Route element={<DashboardLayout />}>
                    <Route index element={<DashboardPage />} />
                    <Route path="inventory" element={<InventoryPage />} />
                    <Route path="product/new" element={<ProductFormPage />} />
                    <Route path="product/:id" element={<ProductDetailPage />} />
                    <Route path="product/:id/edit" element={<ProductFormPage />} />
                    <Route path="alerts" element={<AlertsPage />} />
                    <Route path="export" element={<ExportPage />} />
                    <Route path="admin" element={<AdminPage />} />
                    <Route path="deleted-products" element={<DeletedProductsPage />} />
                    <Route path="*" element={<NotFound />} />
                  </Route>
                </Route>
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </InventoryProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
