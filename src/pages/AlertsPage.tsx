import { AlertTriangle, XCircle } from 'lucide-react';
import { useInventory } from '@/contexts/InventoryContext';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

export default function AlertsPage() {
  const { allProducts } = useInventory();
  const navigate = useNavigate();

  const lowStock = allProducts.filter(p => p.status === 'Low');
  const outOfStock = allProducts.filter(p => p.status === 'Out of Stock');
  const formatETB = (v: number) => `ETB ${v.toLocaleString()}`;

  const AlertSection = ({
    title,
    items,
    icon: Icon,
    color,
  }: {
    title: string;
    items: typeof allProducts;
    icon: typeof AlertTriangle;
    color: string;
  }) => (
    <div className="stat-card">
      <div className="flex items-center gap-2 mb-4">
        <Icon className={cn("w-4 h-4", color)} />
        <h3 className="text-sm font-semibold text-foreground">{title} ({items.length})</h3>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground py-4">No items</p>
      ) : (
        <div className="space-y-2">
          {items.map(p => (
            <button
              key={p._id}
              onClick={() => navigate(`/product/${p._id}`)}
              className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors text-left"
            >
              <div>
                <p className="text-sm font-medium text-foreground">{p.name}</p>
                <p className="text-xs text-muted-foreground">{p.brand} · {p.partNumber}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-foreground">{p.quantity} units</p>
                <p className="text-xs text-muted-foreground">{formatETB(p.sellPrice)}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="page-header">Alerts & Notifications</h1>
        <p className="page-subheader">Stock alerts requiring attention</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AlertSection title="Out of Stock" items={outOfStock} icon={XCircle} color="text-destructive" />
        <AlertSection title="Low Stock" items={lowStock} icon={AlertTriangle} color="text-warning" />
      </div>
    </div>
  );
}
