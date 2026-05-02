import { useState, useEffect } from 'react';
import { Trash2, User, Calendar, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { auditService, DeletedProduct } from '@/services/audit.service';
import { toast } from 'sonner';

export default function DeletedProductsPage() {
  const { isSuperAdmin } = useAuth();
  const navigate = useNavigate();
  const [deleted, setDeleted] = useState<DeletedProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (!isSuperAdmin) return;
    auditService.getDeletedProducts()
      .then(setDeleted)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [isSuperAdmin]);

  const handleDelete = async (productId: string) => {
    try {
      await auditService.deleteDeletedProduct(productId);
      setDeleted(prev => prev.filter(d => d.productId !== productId));
      toast.success('Record permanently removed');
    } catch (e: any) {
      toast.error(e.message || 'Failed to remove record');
    } finally {
      setConfirmId(null);
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="max-w-2xl mx-auto animate-fade-in">
        <div className="stat-card text-center py-12">
          <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-foreground mb-2">Access Denied</h2>
          <p className="text-muted-foreground mb-6">Only super administrators can access this page.</p>
          <button onClick={() => navigate('/')} className="h-10 px-6 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="page-header">Deleted Products</h1>
        <p className="page-subheader">Products that have been removed from the system</p>
      </div>

      <div className="stat-card">
        <div className="flex items-center gap-2 mb-4">
          <Trash2 className="w-4 h-4 text-destructive" />
          <h3 className="text-sm font-semibold text-foreground">
            Deletion History ({deleted.length})
          </h3>
        </div>

        {isLoading ? (
          <p className="text-sm text-muted-foreground py-6 text-center">Loading...</p>
        ) : deleted.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">No products have been deleted</p>
        ) : (
          <div className="space-y-2">
            {deleted.map((item) => (
              <div key={item.productId} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.productName}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <User className="w-3 h-3" /> {item.deletedBy}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        {new Date(item.deletedAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                {confirmId === item.productId ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-muted-foreground">Sure?</span>
                    <button
                      onClick={() => handleDelete(item.productId)}
                      className="h-7 px-3 rounded-lg bg-destructive text-destructive-foreground text-xs font-medium hover:opacity-90 transition-opacity"
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => setConfirmId(null)}
                      className="h-7 px-3 rounded-lg border border-border text-xs text-foreground hover:bg-muted transition-colors"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmId(item.productId)}
                    className="w-8 h-8 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors flex items-center justify-center shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
