import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { useInventory } from '@/contexts/InventoryContext';
import { BRANDS, MODELS, CATEGORIES, CONDITIONS } from '@/data/types';
import type { Condition } from '@/data/types';
import { toast } from 'sonner';

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = id && id !== 'new';
  const { products, addProduct, updateProduct } = useInventory();
  const navigate = useNavigate();
  const existing = isEdit ? products.find(p => p._id === id) : null;

  const [form, setForm] = useState({
    name: existing?.name || '',
    partNumber: existing?.partNumber || '',
    brand: existing?.brand || BRANDS[0],
    compatibleModels: existing?.compatibleModels || [],
    category: existing?.category || CATEGORIES[0],
    condition: (existing?.condition || 'New') as Condition,
    quantity: existing?.quantity ?? 0,
    minLevel: existing?.minLevel ?? 0,
    costPrice: existing?.costPrice || 0,
    sellPrice: existing?.sellPrice || 0,
    storageLocation: existing?.storageLocation || '',
  });

  // Raw string state for numeric inputs so the user can freely edit
  const [quantityRaw, setQuantityRaw] = useState(String(form.quantity));
  const [minLevelRaw, setMinLevelRaw] = useState(String(form.minLevel));
  const [costPriceRaw, setCostPriceRaw] = useState(String(form.costPrice));
  const [sellPriceRaw, setSellPriceRaw] = useState(String(form.sellPrice));

  const availableModels = MODELS[form.brand] || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.partNumber) {
      toast.error('Please fill all required fields');
      return;
    }
    if (!form.costPrice || !form.sellPrice) {
      toast.error('Cost price and sell price are required');
      return;
    }
    if (isEdit && existing) {
      updateProduct(existing._id, form);
      toast.success('Product updated');
      navigate(`/product/${existing._id}`);
    } else {
      addProduct(form);
      toast.success('Product added');
      navigate('/inventory');
    }
  };

  const toggleModel = (model: string) => {
    setForm(f => ({
      ...f,
      compatibleModels: f.compatibleModels.includes(model)
        ? f.compatibleModels.filter(m => m !== model)
        : [...f.compatibleModels, model],
    }));
  };

  const inputClass = "w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring";
  const labelClass = "block text-sm font-medium text-foreground mb-1.5";

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="page-header">{isEdit ? 'Edit Product' : 'Add Product'}</h1>
          <p className="page-subheader">{isEdit ? 'Update product details' : 'Add a new EV spare part'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Product Name <span className="text-red-500">*</span></label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputClass} required />
          </div>
          <div>
            <label className={labelClass}>Part Number <span className="text-red-500">*</span></label>
            <input value={form.partNumber} onChange={e => setForm(f => ({ ...f, partNumber: e.target.value }))} className={inputClass} required />
          </div>
          <div>
            <label className={labelClass}>Brand</label>
            <select value={form.brand} onChange={e => setForm(f => ({ ...f, brand: e.target.value, compatibleModels: [] }))} className={inputClass}>
              {BRANDS.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Category</label>
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className={inputClass}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Condition</label>
            <select value={form.condition} onChange={e => setForm(f => ({ ...f, condition: e.target.value as Condition }))} className={inputClass}>
              {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Storage Location</label>
            <input value={form.storageLocation} onChange={e => setForm(f => ({ ...f, storageLocation: e.target.value }))} placeholder="e.g. Shelf A3, Rack B2" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Quantity</label>
            <input type="number" min={0} value={quantityRaw}
              onChange={e => {
                setQuantityRaw(e.target.value);
                setForm(f => ({ ...f, quantity: parseInt(e.target.value) || 0 }));
              }}
              onBlur={() => setQuantityRaw(String(form.quantity))}
              className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Minimum stock level</label>
            <input type="number" min={0} value={minLevelRaw}
              onChange={e => {
                setMinLevelRaw(e.target.value);
                setForm(f => ({ ...f, minLevel: Math.max(0, parseInt(e.target.value) || 0) }));
              }}
              onBlur={() => setMinLevelRaw(String(form.minLevel))}
              className={inputClass} />
            <p className="text-xs text-muted-foreground mt-1">Alert when quantity drops below this. Use 0 to turn off.</p>
          </div>
          <div>
            <label className={labelClass}>Cost Price (ETB) <span className="text-red-500">*</span></label>
            <input type="number" min={0} step="0.01" value={costPriceRaw}
              onChange={e => {
                setCostPriceRaw(e.target.value);
                setForm(f => ({ ...f, costPrice: parseFloat(e.target.value) || 0 }));
              }}
              onBlur={() => setCostPriceRaw(String(form.costPrice))}
              className={inputClass} required />
          </div>
          <div>
            <label className={labelClass}>Sell Price (ETB) <span className="text-red-500">*</span></label>
            <input type="number" min={0} step="0.01" value={sellPriceRaw}
              onChange={e => {
                setSellPriceRaw(e.target.value);
                setForm(f => ({ ...f, sellPrice: parseFloat(e.target.value) || 0 }));
              }}
              onBlur={() => setSellPriceRaw(String(form.sellPrice))}
              className={inputClass} required />
          </div>
        </div>

        {/* Compatible Models */}
        <div>
          <label className={labelClass}>Compatible Models</label>
          <div className="flex flex-wrap gap-2">
            {availableModels.map(m => (
              <button
                key={m} type="button"
                onClick={() => toggleModel(m)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  form.compatibleModels.includes(m)
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-muted text-muted-foreground border-border hover:border-primary/50'
                }`}
              >
                {m}
              </button>
            ))}
            {availableModels.length === 0 && <p className="text-xs text-muted-foreground">Select a brand first</p>}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="h-10 px-4 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors">Cancel</button>
          <button type="submit" className="flex items-center gap-2 h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
            <Save className="w-4 h-4" /> {isEdit ? 'Update' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
}
