import { Package, AlertTriangle, XCircle, ArrowRight } from 'lucide-react';
import { useInventory } from '@/contexts/InventoryContext';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function DashboardPage() {
  const { allProducts } = useInventory();
  const navigate = useNavigate();

  const totalProducts = allProducts.length;
  const totalStock = allProducts.reduce((s, p) => s + p.quantity, 0);
  const lowStock = allProducts.filter(p => p.status === 'Low');
  const outOfStock = allProducts.filter(p => p.status === 'Out of Stock');
  const inStock = allProducts.filter(p => p.status === 'In Stock');
  const recentlyAdded = [...allProducts].sort((a, b) => b.dateAdded.localeCompare(a.dateAdded)).slice(0, 5);

  const stockDistribution = [
    { name: 'In Stock', value: inStock.length, color: 'hsl(var(--success))' },
    { name: 'Low Stock', value: lowStock.length, color: 'hsl(var(--warning))' },
    { name: 'Out of Stock', value: outOfStock.length, color: 'hsl(var(--destructive))' },
  ];

  const formatETB = (v: number) => `ETB ${v.toLocaleString()}`;

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="page-header">Dashboard</h1>

      {/* Summary row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <SummaryCard label="Products" value={totalProducts} icon={<Package className="w-5 h-5 text-primary" />} />
        <SummaryCard label="Total Stock" value={totalStock} icon={<Package className="w-5 h-5 text-success" />} />
        <SummaryCard
          label="Low Stock"
          value={lowStock.length}
          icon={<AlertTriangle className="w-5 h-5 text-warning" />}
          onClick={() => navigate('/alerts')}
          highlight={lowStock.length > 0}
        />
        <SummaryCard
          label="Out of Stock"
          value={outOfStock.length}
          icon={<XCircle className="w-5 h-5 text-destructive" />}
          onClick={() => navigate('/alerts')}
          highlight={outOfStock.length > 0}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Stock overview chart */}
        <div className="lg:col-span-2 stat-card">
          <h2 className="text-sm font-semibold text-foreground mb-4">Stock Overview</h2>
          <div className="h-44 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stockDistribution} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" stroke="none" paddingAngle={2}>
                  {stockDistribution.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => [`${v} items`]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-5 mt-1">
            {stockDistribution.map(s => (
              <div key={s.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                {s.name} ({s.value})
              </div>
            ))}
          </div>
        </div>

        {/* Recently added */}
        <div className="lg:col-span-3 stat-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">Recently Added</h2>
            <button onClick={() => navigate('/inventory')} className="text-xs text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y divide-border">
            {recentlyAdded.map(p => (
              <button
                key={p._id}
                onClick={() => navigate(`/product/${p._id}`)}
                className="w-full flex items-center justify-between py-2.5 hover:bg-muted/50 -mx-1 px-1 rounded transition-colors text-left"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.brand} · {p.category}</p>
                </div>
                <div className="text-right shrink-0 ml-3">
                  <p className="text-sm font-medium text-foreground">{formatETB(p.sellPrice)}</p>
                  <p className="text-xs text-muted-foreground">{p.quantity} in stock</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Needs attention */}
      {(lowStock.length > 0 || outOfStock.length > 0) && (
        <div className="stat-card border-warning/30">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-warning" />
              Needs Attention
            </h2>
            <button onClick={() => navigate('/alerts')} className="text-xs text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y divide-border">
            {[...outOfStock, ...lowStock].slice(0, 5).map(p => (
              <button
                key={p._id}
                onClick={() => navigate(`/product/${p._id}`)}
                className="w-full flex items-center justify-between py-2.5 hover:bg-muted/50 -mx-1 px-1 rounded transition-colors text-left"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.brand} · {p.partNumber}</p>
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ml-3 ${
                  p.status === 'Out of Stock' ? 'bg-destructive/10 text-destructive' : 'bg-warning/10 text-warning'
                }`}>{p.quantity} left · {p.status}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value, icon, onClick, highlight }: {
  label: string; value: number; icon: React.ReactNode; onClick?: () => void; highlight?: boolean;
}) {
  const Comp = onClick ? 'button' : 'div';
  return (
    <Comp
      onClick={onClick}
      className={`stat-card flex items-center gap-3 ${onClick ? 'cursor-pointer hover:shadow-md' : ''} ${highlight ? 'ring-1 ring-warning/30' : ''}`}
    >
      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="text-left">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-xl font-bold text-foreground">{value}</p>
      </div>
    </Comp>
  );
}
