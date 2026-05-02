import { Download, Upload, AlertCircle } from 'lucide-react';
import { useInventory } from '@/contexts/InventoryContext';
import { toast } from 'sonner';
import { productService } from '@/services/product.service';
import { useState, useRef } from 'react';

export default function ExportPage() {
  const { allProducts, refreshProducts } = useInventory();
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportToCSV = () => {
    if (allProducts.length === 0) {
      toast.error('No products to export');
      return;
    }

    const headers = [
      'Product Name',
      'Part Number',
      'Brand',
      'Category',
      'Quantity',
      'Condition',
      'Min Stock Level',
      'Cost Price',
      'Sell Price',
      'Compatible Models',
    ];

    const rows = allProducts.map(p => [
      p.name,
      p.partNumber,
      p.brand,
      p.category,
      p.quantity,
      p.condition,
      p.minLevel,
      p.costPrice,
      p.sellPrice,
      p.compatibleModels.join('; '),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `inventory_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success(`Exported ${allProducts.length} products`);
  };

  const parseCSV = (text: string): any[] => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    const products = [];

    for (let i = 1; i < lines.length; i++) {
      const values: string[] = [];
      let current = '';
      let inQuotes = false;

      for (let char of lines[i]) {
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      values.push(current.trim());

      if (values.length === headers.length) {
        const product: any = {};
        headers.forEach((header, index) => {
          const value = values[index].replace(/^"|"$/g, '').trim();
          
          switch (header) {
            case 'Product Name':
              product.name = value;
              break;
            case 'Part Number':
              product.partNumber = value;
              break;
            case 'Brand':
              product.brand = value;
              break;
            case 'Category':
              product.category = value;
              break;
            case 'Quantity':
              product.quantity = parseInt(value) || 0;
              break;
            case 'Condition':
              product.condition = value;
              break;
            case 'Min Stock Level':
              product.minLevel = parseInt(value) || 0;
              break;
            case 'Cost Price':
              product.costPrice = parseFloat(value) || 0;
              break;
            case 'Sell Price':
              product.sellPrice = parseFloat(value) || 0;
              break;
            case 'Compatible Models':
              product.compatibleModels = value.split(';').map(m => m.trim()).filter(m => m);
              break;
          }
        });

        if (product.name && product.partNumber) {
          products.push(product);
        }
      }
    }

    return products;
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast.error('Please select a CSV file');
      return;
    }

    setIsImporting(true);

    try {
      const text = await file.text();
      const parsedProducts = parseCSV(text);

      if (parsedProducts.length === 0) {
        toast.error('No valid products found in CSV file');
        setIsImporting(false);
        return;
      }

      const response = await productService.import(parsedProducts);
      
      const { created, updated, failed } = response.results;
      
      if (failed > 0) {
        toast.warning(
          `Import completed: ${created} created, ${updated} updated, ${failed} failed`,
          { duration: 5000 }
        );
        console.log('Failed imports:', response.results.details.failed);
      } else {
        toast.success(
          `Successfully imported ${created + updated} products (${created} new, ${updated} updated)`
        );
      }

      await refreshProducts();
    } catch (error: any) {
      console.error('Import error:', error);
      toast.error(error.response?.data?.message || 'Failed to import products');
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="page-header">Import & Export Data</h1>
        <p className="page-subheader">Import products from CSV or export inventory data</p>
      </div>

      {/* Import Section */}
      <div className="stat-card">
        <div className="flex items-center gap-2 mb-4">
          <Upload className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Import Products</h3>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-muted/50">
            <p className="text-sm text-foreground mb-2 font-semibold">
              CSV Format Required:
            </p>
            <p className="text-xs text-muted-foreground font-mono">
              Product Name, Part Number, Brand, Category, Quantity, Condition, Min Stock Level, Cost Price, Sell Price, Compatible Models
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileSelect}
            className="hidden"
            id="csv-upload"
          />

          <label
            htmlFor="csv-upload"
            className={`flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity w-full justify-center cursor-pointer ${
              isImporting ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <Upload className="w-4 h-4" />
            {isImporting ? 'Importing...' : 'Select CSV File to Import'}
          </label>

          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <div className="flex gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-600 dark:text-amber-400">
                <span className="font-semibold">Note:</span> Products with existing part numbers will be updated. 
                Compatible Models should be separated by semicolons (;).
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Export Section */}
      <div className="stat-card">
        <div className="flex items-center gap-2 mb-4">
          <Download className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Export Inventory</h3>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-muted/50">
            <p className="text-sm text-foreground mb-2">
              <span className="font-semibold">{allProducts.length}</span> products ready to export
            </p>
            <p className="text-xs text-muted-foreground">
              Export includes all product details in the same format required for import.
            </p>
          </div>

          <button
            onClick={exportToCSV}
            disabled={allProducts.length === 0}
            className="flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed w-full justify-center"
          >
            <Download className="w-4 h-4" />
            Export to CSV
          </button>

          <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <p className="text-xs text-blue-600 dark:text-blue-400">
              <span className="font-semibold">Tip:</span> The exported CSV file can be opened in Excel, 
              Google Sheets, or any spreadsheet application.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
