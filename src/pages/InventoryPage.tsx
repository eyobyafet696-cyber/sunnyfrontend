import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Plus, Minus, X, Trash2 } from 'lucide-react';
import { useInventory } from '@/contexts/InventoryContext';
import { BRANDS, CATEGORIES, CONDITIONS, STOCK_STATUSES } from '@/data/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function InventoryPage() {
  const { products, allProducts, addStock, removeStock, deleteProduct, hasMore, loadMoreProducts, isLoading, totalProducts } = useInventory();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [showFilters, setShowFilters] = useState(false);
  const [brandFilter, setBrandFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [conditionFilter, setConditionFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('name');

  // Sync search state with URL parameter changes
  useEffect(() => {
    const searchParam = searchParams.get('search') || '';
    setSearch(searchParam);
  }, [searchParams]);

  const activeFilterCount = [brandFilter, categoryFilter, conditionFilter, statusFilter].filter(Boolean).length;

  const clearFilters = () => {
    setBrandFilter('');
    setCategoryFilter('');
    setConditionFilter('');
    setStatusFilter('');
  };

  const filtered = useMemo(() => {
    // Use allProducts for search/filtering to search across all products
    let result = [...allProducts];
    const q = search.toLowerCase();
    if (q) result = result.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.partNumber.toLowerCase().includes(q) ||
      p.compatibleModels.some(m => m.toLowerCase().includes(q))
    );
    if (brandFilter) result = result.filter(p => p.brand === brandFilter);
    if (categoryFilter) result = result.filter(p => p.category === categoryFilter);
    if (conditionFilter) result = result.filter(p => p.condition === conditionFilter);
    if (statusFilter) result = result.filter(p => p.status === statusFilter);

    result.sort((a, b) => {
      switch (sortBy) {
        case 'price-asc': return a.sellPrice - b.sellPrice;
        case 'price-desc': return b.sellPrice - a.sellPrice;
        case 'qty-asc': return a.quantity - b.quantity;
        case 'qty-desc': return b.quantity - a.quantity;
        case 'recent': return b.dateAdded.localeCompare(a.dateAdded);
        default: return a.name.localeCompare(b.name);
      }
    });
    return result;
  }, [allProducts, search, brandFilter, categoryFilter, conditionFilter, statusFilter, sortBy]);

  const handleDelete = async (e: React.MouseEvent, productId: string, productName: string) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${productName}"? This action cannot be undone.`)) {
      await deleteProduct(productId);
    }
  };

  const formatETB = (v: number) => `ETB ${v.toLocaleString()}`;
  const selectClass = "h-9 px-3 rounded-lg bg-muted border-0 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="page-header">Inventory</h1>
        <button onClick={() => navigate('/product/new')} className="flex items-center gap-2 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Search + Filter bar — sort is full-width below search on mobile, inline from sm+ */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">
        <div className="flex gap-2 min-w-0 flex-1">
          <div className="flex-1 relative min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text" placeholder="Search by name, part number, or model..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-4 rounded-lg bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "flex items-center gap-1.5 h-9 px-3 rounded-lg border text-sm font-medium transition-colors shrink-0",
              showFilters ? "bg-primary text-primary-foreground border-primary" : "bg-card text-foreground border-border hover:bg-muted"
            )}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-bold">{activeFilterCount}</span>
            )}
          </button>
        </div>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} className={cn(selectClass, "w-full sm:w-auto shrink-0")}>
          <option value="name">Sort: Name</option>
          <option value="price-asc">Price ↑</option>
          <option value="price-desc">Price ↓</option>
          <option value="qty-asc">Qty ↑</option>
          <option value="qty-desc">Qty ↓</option>
          <option value="recent">Newest</option>
        </select>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="flex flex-wrap items-center gap-2 p-3 bg-card border border-border rounded-xl animate-fade-in">
          <select value={brandFilter} onChange={e => setBrandFilter(e.target.value)} className={selectClass}>
            <option value="">All Brands</option>
            {BRANDS.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className={selectClass}>
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={conditionFilter} onChange={e => setConditionFilter(e.target.value)} className={selectClass}>
            <option value="">All Conditions</option>
            {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className={selectClass}>
            <option value="">All Status</option>
            {STOCK_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          {activeFilterCount > 0 && (
            <button onClick={clearFilters} className="text-xs text-destructive hover:underline flex items-center gap-1">
              <X className="w-3 h-3" /> Clear all
            </button>
          )}
        </div>
      )}

      {/* Results count */}
      <p className="text-xs text-muted-foreground">{filtered.length} product{filtered.length !== 1 ? 's' : ''} found</p>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Product</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Category</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Condition</th>
                <th className="text-center px-4 py-3 font-medium text-muted-foreground w-20">Qty</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">Price</th>
                <th className="text-center px-4 py-3 font-medium text-muted-foreground w-24">Status</th>
                <th className="text-center px-4 py-3 font-medium text-muted-foreground w-28">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p._id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => navigate(`/product/${p._id}`)}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.brand} · <span className="font-mono">{p.partNumber}</span></p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell">{p.category}</td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className={cn("text-xs px-2 py-0.5 rounded-full",
                      p.condition === 'New' ? 'bg-success/10 text-success' :
                      p.condition === 'Refurbished' ? 'bg-primary/10 text-primary' :
                      'bg-warning/10 text-warning'
                    )}>{p.condition}</span>
                  </td>
                  <td className="px-4 py-3 text-center font-medium text-foreground">{p.quantity}</td>
                  <td className="px-4 py-3 text-right font-medium text-foreground">
                    <p>{formatETB(p.sellPrice)}</p>
                    <p className="text-xs text-muted-foreground">Cost: {formatETB(p.costPrice)}</p>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full",
                      p.status === 'In Stock' ? 'bg-success/10 text-success' :
                      p.status === 'Low' ? 'bg-warning/10 text-warning' :
                      'bg-destructive/10 text-destructive'
                    )}>{p.status}</span>
                  </td>
                  <td className="px-4 py-3 text-center" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => removeStock(p._id, 1, 'Quick remove')} disabled={p.quantity === 0} className="w-7 h-7 rounded-md bg-muted text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors disabled:opacity-30 flex items-center justify-center">
                        <Minus className="w-3 h-3" />
                      </button>
                      <button onClick={() => addStock(p._id, 1, 'Quick add')} className="w-7 h-7 rounded-md bg-muted text-muted-foreground hover:bg-success/10 hover:text-success transition-colors flex items-center justify-center">
                        <Plus className="w-3 h-3" />
                      </button>
                      <button 
                        onClick={(e) => handleDelete(e, p._id, p.name)} 
                        className="w-7 h-7 rounded-md bg-muted text-muted-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors flex items-center justify-center"
                        title="Delete product"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="text-center py-12 text-muted-foreground">No products found. Try adjusting your search or filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Load More Button */}
      {hasMore && !search && !brandFilter && !categoryFilter && !conditionFilter && !statusFilter && (
        <div className="flex justify-center">
          <button
            onClick={loadMoreProducts}
            disabled={isLoading}
            className="h-10 px-6 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Loading...' : `Load More (${products.length} of ${totalProducts})`}
          </button>
        </div>
      )}
    </div>
  );
}
