import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Edit, Plus, Minus, MapPin, Tag, Layers, Clock, History } from 'lucide-react';
import { useInventory } from '@/contexts/InventoryContext';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { stockService } from '@/services/stock.service';
import { auditService } from '@/services/audit.service';
import { productService } from '@/services/product.service';
import { StockMovement, AuditLog } from '@/data/types';

const PAGE_SIZE = 5;

export default function ProductDetailPage() {
  const params = useParams();
  const id = params.id;
  const navigate = useNavigate();
  const location = useLocation();
  const { products, addStock, removeStock, refreshProducts, refreshNotifications } = useInventory();
  
  const [product, setProduct] = useState(products.find(p => p._id === id));
  const [productLoading, setProductLoading] = useState(false);
  const [stockAction, setStockAction] = useState<'add' | 'remove' | null>(null);
  const [stockQty, setStockQty] = useState(1);
  const [stockNote, setStockNote] = useState('');

  // Stock movements - load more
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [movPage, setMovPage] = useState(1);
  const [movHasMore, setMovHasMore] = useState(false);
  const [movLoading, setMovLoading] = useState(false);

  // Audit logs - load more
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [logPage, setLogPage] = useState(1);
  const [logHasMore, setLogHasMore] = useState(false);
  const [logLoading, setLogLoading] = useState(false);

  const fetchMovements = useCallback(async (page: number, append = false) => {
    if (!id || typeof id !== 'string') return;
    setMovLoading(true);
    try {
      const data = await stockService.getMovementsByProduct(id, page, PAGE_SIZE);
      setMovements(prev => append ? [...prev, ...data.movements] : data.movements);
      setMovHasMore(data.pagination.hasMore);
      setMovPage(page);
    } catch (e) {
      console.error(e);
    } finally {
      setMovLoading(false);
    }
  }, [id]);

  const fetchLogs = useCallback(async (page: number, append = false) => {
    if (!id || typeof id !== 'string') return;
    setLogLoading(true);
    try {
      const data = await auditService.getByProduct(id, page, PAGE_SIZE);
      setLogs(prev => append ? [...prev, ...data.logs] : data.logs);
      setLogHasMore(data.pagination.hasMore);
      setLogPage(page);
    } catch (e) {
      console.error(e);
    } finally {
      setLogLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!id || typeof id !== 'string') return;
    
    // Try to find product in local state first
    const localProduct = products.find(p => p._id === id);
    if (localProduct) {
      setProduct(localProduct);
      fetchMovements(1);
      fetchLogs(1);
    } else {
      // If not found locally, fetch from API
      setProductLoading(true);
      productService.getById(id)
        .then(data => {
          setProduct(data);
          fetchMovements(1);
          fetchLogs(1);
        })
        .catch(err => {
          console.error('Failed to fetch product:', err);
          setProduct(undefined);
        })
        .finally(() => setProductLoading(false));
    }
    
    refreshProducts();
    refreshNotifications();
  }, [id, location.key]);
  
  if (!id || typeof id !== 'string') {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Invalid product ID</p>
      </div>
    );
  }
  
  if (productLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Loading product...</p>
      </div>
    );
  }
  
  if (!product) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Product not found or has been deleted</p>
      </div>
    );
  }

  const formatETB = (v: number) => `ETB ${v.toLocaleString()}`;

  const handleStockAction = async () => {
    if (stockQty <= 0) return;
    if (stockAction === 'add') {
      await addStock(product._id, stockQty, stockNote || 'Stock added');
      toast.success(`Added ${stockQty} units`);
    } else {
      await removeStock(product._id, stockQty, stockNote || 'Stock removed');
      toast.success(`Removed ${stockQty} units`);
    }
    setStockAction(null);
    setStockQty(1);
    setStockNote('');
    setMovPage(1);
    setLogPage(1);
    fetchMovements(1);
    fetchLogs(1);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="page-header">{product.name}</h1>
            <p className="page-subheader font-mono">{product.partNumber}</p>
          </div>
        </div>
        <button onClick={() => navigate(`/product/${id}/edit`)} className="flex items-center gap-2 h-9 px-4 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors">
          <Edit className="w-4 h-4" /> Edit
        </button>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="stat-card md:col-span-2">
          <h3 className="text-sm font-semibold text-foreground mb-4">Product Details</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-muted-foreground">Brand</span><p className="font-medium text-foreground mt-0.5">{product.brand}</p></div>
            <div><span className="text-muted-foreground">Category</span><p className="font-medium text-foreground mt-0.5">{product.category}</p></div>
            <div><span className="text-muted-foreground">Condition</span><p className="mt-0.5"><span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", product.condition === 'New' ? 'bg-success/10 text-success' : product.condition === 'Refurbished' ? 'bg-primary/10 text-primary' : 'bg-warning/10 text-warning')}>{product.condition}</span></p></div>
            <div><span className="text-muted-foreground">Compatible Models</span><div className="flex flex-wrap gap-1 mt-1">{product.compatibleModels.map(m => <span key={m} className="text-xs px-2 py-0.5 rounded-full bg-muted text-foreground">{m}</span>)}</div></div>
            <div className="flex items-start gap-2"><MapPin className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" /><div><span className="text-muted-foreground">Storage</span><p className="font-medium text-foreground mt-0.5">{product.storageLocation}</p></div></div>
            <div><span className="text-muted-foreground">Added</span><p className="font-medium text-foreground mt-0.5">{product.dateAdded}</p></div>
            {product.minLevel > 0 && (
              <div><span className="text-muted-foreground">Minimum stock level</span><p className="font-medium text-foreground mt-0.5">{product.minLevel}</p></div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="stat-card text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Layers className="w-4 h-4 text-primary" />
              <span className="text-xs text-muted-foreground uppercase tracking-wide">Stock</span>
            </div>
            <p className="text-3xl font-bold text-foreground">{product.quantity}</p>
            <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full mt-2 inline-block",
              product.status === 'In Stock' ? 'bg-success/10 text-success' :
              product.status === 'Low' ? 'bg-warning/10 text-warning' :
              'bg-destructive/10 text-destructive'
            )}>{product.status}</span>
            {product.minLevel > 0 && product.quantity < product.minLevel && (
              <p className="text-xs text-warning font-medium mt-2">Below minimum ({product.minLevel} required)</p>
            )}
          </div>
          <div className="stat-card text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Tag className="w-4 h-4 text-primary" />
              <span className="text-xs text-muted-foreground uppercase tracking-wide">Pricing</span>
            </div>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Cost</span>
                <span className="font-semibold text-foreground">{formatETB(product.costPrice)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Sell</span>
                <span className="font-semibold text-foreground">{formatETB(product.sellPrice)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stock Actions */}
      <div className="stat-card">
        <h3 className="text-sm font-semibold text-foreground mb-3">Stock Management</h3>
        {!stockAction ? (
          <div className="flex gap-2">
            <button onClick={() => setStockAction('add')} className="flex items-center gap-2 h-9 px-4 rounded-lg bg-success text-success-foreground text-sm font-medium hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" /> Add Stock
            </button>
            <button onClick={() => setStockAction('remove')} className="flex items-center gap-2 h-9 px-4 rounded-lg bg-destructive text-destructive-foreground text-sm font-medium hover:opacity-90 transition-opacity">
              <Minus className="w-4 h-4" /> Remove Stock
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-end gap-3 animate-fade-in">
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Quantity</label>
              <input type="number" min={1} value={stockQty} onChange={e => setStockQty(parseInt(e.target.value) || 1)} className="w-24 h-9 px-3 rounded-lg bg-muted border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs text-muted-foreground mb-1">Note</label>
              <input value={stockNote} onChange={e => setStockNote(e.target.value)} placeholder="Reason..." className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <button onClick={handleStockAction} className={cn("h-9 px-4 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity", stockAction === 'add' ? 'bg-success text-success-foreground' : 'bg-destructive text-destructive-foreground')}>
              Confirm {stockAction === 'add' ? 'Add' : 'Remove'}
            </button>
            <button onClick={() => setStockAction(null)} className="h-9 px-3 rounded-lg border border-border text-sm text-foreground hover:bg-muted transition-colors">Cancel</button>
          </div>
        )}
      </div>

      {/* Stock Movement History */}
      <div className="stat-card">
        <div className="flex items-center gap-2 mb-3">
          <History className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Stock Movement History</h3>
        </div>
        {movements.length === 0 && !movLoading ? (
          <p className="text-sm text-muted-foreground py-4">No stock movements recorded</p>
        ) : (
          <div className="space-y-2">
            {movements.map(m => (
              <div key={m._id} className="flex items-center justify-between p-2.5 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <span className={cn("w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold", m.type === 'add' ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive')}>
                    {m.type === 'add' ? '+' : '-'}{m.quantity}
                  </span>
                  <div>
                    <p className="text-sm text-foreground">{m.note}</p>
                    <p className="text-xs text-muted-foreground">by {m.user}</p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{m.date}</span>
              </div>
            ))}
            {movHasMore && (
              <button
                onClick={() => fetchMovements(movPage + 1, true)}
                disabled={movLoading}
                className="w-full mt-1 h-8 rounded-lg text-xs text-muted-foreground hover:bg-muted disabled:opacity-50 transition-colors"
              >
                {movLoading ? 'Loading...' : 'Load more'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Audit Log */}
      <div className="stat-card">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Audit Log</h3>
        </div>
        {logs.length === 0 && !logLoading ? (
          <p className="text-sm text-muted-foreground py-4">No audit entries</p>
        ) : (
          <div className="space-y-2">
            {logs.map(l => (
              <div key={l._id} className="flex items-center justify-between p-2.5 rounded-lg bg-muted/50">
                <div>
                  <p className="text-sm text-foreground">{l.action}</p>
                  {l.field && (
                    <p className="text-xs text-muted-foreground">
                      {l.field}: {l.oldValue ?? '—'} → {l.newValue ?? '—'}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">by {l.user}</p>
                </div>
                <span className="text-xs text-muted-foreground">{new Date(l.timestamp).toLocaleDateString()}</span>
              </div>
            ))}
            {logHasMore && (
              <button
                onClick={() => fetchLogs(logPage + 1, true)}
                disabled={logLoading}
                className="w-full mt-1 h-8 rounded-lg text-xs text-muted-foreground hover:bg-muted disabled:opacity-50 transition-colors"
              >
                {logLoading ? 'Loading...' : 'Load more'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
