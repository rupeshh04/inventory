'use client';

import { useState, useEffect, FormEvent } from 'react';
import { IProduct, ICategory, ISupplier, ProductFormData } from '@/types';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { GST_RATES } from '@/lib/gst';
import toast from 'react-hot-toast';

interface ProductFormProps {
  product?: IProduct | null;
  onSuccess: () => void;
  onCancel: () => void;
}

const UNITS = ['pcs', 'kg', 'ltr', 'mtr', 'box', 'pack', 'set', 'pair'];

export function ProductForm({ product, onSuccess, onCancel }: ProductFormProps) {
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [suppliers, setSuppliers] = useState<ISupplier[]>([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState<ProductFormData>({
    name: product?.name || '',
    sku: product?.sku || '',
    description: product?.description || '',
    price: product?.price || 0,
    quantity: product?.quantity || 0,
    gstRate: product?.gstRate || 18,
    category: typeof product?.category === 'object' ? (product.category as ICategory)._id : product?.category || '',
    supplier: typeof product?.supplier === 'object' ? (product.supplier as ISupplier)._id : product?.supplier || '',
    lowStockThreshold: product?.lowStockThreshold || 5,
    unit: product?.unit || 'pcs',
  });

  useEffect(() => {
    Promise.all([
      fetch('/api/categories').then((r) => r.json()),
      fetch('/api/suppliers').then((r) => r.json()),
    ]).then(([cats, sups]) => {
      if (cats.success) setCategories(cats.data);
      if (sups.success) setSuppliers(sups.data);
    });
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Product name is required');
    if (!form.category) return toast.error('Please select a category');
    if (!form.supplier) return toast.error('Please select a supplier');

    setLoading(true);
    try {
      const url = product ? `/api/products/${product._id}` : '/api/products';
      const method = product ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save product');

      toast.success(product ? 'Product updated!' : 'Product created!');
      onSuccess();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error saving product');
    } finally {
      setLoading(false);
    }
  };

  const set = (field: keyof ProductFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const val = ['price', 'quantity', 'gstRate', 'lowStockThreshold'].includes(field)
      ? parseFloat(e.target.value) || 0
      : e.target.value;
    setForm((prev) => ({ ...prev, [field]: val }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <Input label="Product Name *" value={form.name} onChange={set('name')} placeholder="e.g., LED Bulb 9W" required />
        </div>
        <Input label="SKU / Code" value={form.sku} onChange={set('sku')} placeholder="e.g., LED-001" />
        <Select
          label="Unit"
          value={form.unit}
          onChange={set('unit')}
          options={UNITS.map((u) => ({ label: u, value: u }))}
        />
        <Input label="Selling Price (₹) *" type="number" min="0" step="0.01" value={form.price} onChange={set('price')} required />
        <Input label="Initial Quantity" type="number" min="0" value={form.quantity} onChange={set('quantity')} />
        <Select
          label="GST Rate *"
          value={form.gstRate}
          onChange={set('gstRate')}
          options={GST_RATES.map((r) => ({ label: r.label, value: r.value }))}
        />
        <Input label="Low Stock Threshold" type="number" min="0" value={form.lowStockThreshold} onChange={set('lowStockThreshold')} />
        <Select
          label="Category *"
          value={form.category}
          onChange={set('category')}
          placeholder="Select category"
          options={categories.map((c) => ({ label: c.name, value: c._id }))}
        />
        <Select
          label="Supplier *"
          value={form.supplier}
          onChange={set('supplier')}
          placeholder="Select supplier"
          options={suppliers.map((s) => ({ label: s.name, value: s._id }))}
        />
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
          <textarea
            value={form.description}
            onChange={set('description')}
            rows={2}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition resize-none"
            placeholder="Optional description..."
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>{product ? 'Update Product' : 'Add Product'}</Button>
      </div>
    </form>
  );
}
