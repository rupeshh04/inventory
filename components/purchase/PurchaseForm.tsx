'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { IProduct, ISupplier, PurchaseFormItem } from '@/types';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { calculateGst, formatCurrency } from '@/lib/gst';
import { formatDateInput } from '@/lib/utils';
import { Plus, Trash2, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';

export function PurchaseForm() {
  const router = useRouter();
  const [suppliers, setSuppliers] = useState<ISupplier[]>([]);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(false);

  const [header, setHeader] = useState({
    supplierId: '',
    supplierInvoiceNumber: '',
    date: formatDateInput(),
    notes: '',
    paymentStatus: 'pending' as 'pending' | 'paid',
  });

  const [items, setItems] = useState<PurchaseFormItem[]>([
    { productId: '', productName: '', quantity: 1, price: 0, gstRate: 18, gstAmount: 0, total: 0 },
  ]);

  useEffect(() => {
    Promise.all([
      fetch('/api/suppliers').then((r) => r.json()),
      fetch('/api/products?limit=200').then((r) => r.json()),
    ]).then(([sups, prods]) => {
      if (sups.success) setSuppliers(sups.data);
      if (prods.success) setProducts(prods.data);
    });
  }, []);

  const handleProductSelect = (idx: number, productId: string) => {
    const product = products.find((p) => p._id === productId);
    if (!product) return;
    const calc = calculateGst(product.price, items[idx].quantity, product.gstRate);
    setItems((prev) => prev.map((item, i) =>
      i === idx
        ? { ...item, productId, productName: product.name, price: product.price, gstRate: product.gstRate, gstAmount: calc.gstAmount, total: calc.total }
        : item
    ));
  };

  const updateItemQty = (idx: number, qty: number) => {
    setItems((prev) => prev.map((item, i) => {
      if (i !== idx) return item;
      const calc = calculateGst(item.price, qty, item.gstRate);
      return { ...item, quantity: qty, gstAmount: calc.gstAmount, total: calc.total };
    }));
  };

  const updateItemPrice = (idx: number, price: number) => {
    setItems((prev) => prev.map((item, i) => {
      if (i !== idx) return item;
      const calc = calculateGst(price, item.quantity, item.gstRate);
      return { ...item, price, gstAmount: calc.gstAmount, total: calc.total };
    }));
  };

  const addItem = () =>
    setItems((prev) => [...prev, { productId: '', productName: '', quantity: 1, price: 0, gstRate: 18, gstAmount: 0, total: 0 }]);

  const removeItem = (idx: number) =>
    setItems((prev) => prev.filter((_, i) => i !== idx));

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const totalGst = items.reduce((s, i) => s + i.gstAmount, 0);
  const grandTotal = subtotal + totalGst;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!header.supplierId) return toast.error('Please select a supplier');
    if (items.some((i) => !i.productId)) return toast.error('Please select all products');

    const supplier = suppliers.find((s) => s._id === header.supplierId);
    setLoading(true);
    try {
      const res = await fetch('/api/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          supplier: header.supplierId,
          supplierName: supplier?.name || '',
          supplierInvoiceNumber: header.supplierInvoiceNumber,
          date: header.date,
          notes: header.notes,
          paymentStatus: header.paymentStatus,
          items,
          subtotal: parseFloat(subtotal.toFixed(2)),
          totalGst: parseFloat(totalGst.toFixed(2)),
          grandTotal: parseFloat(grandTotal.toFixed(2)),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save purchase');
      toast.success(`Purchase ${data.data.purchaseNumber} saved! Stock updated.`);
      router.push('/purchase');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error saving purchase');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-6">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <ShoppingCart size={16} /> Purchase Details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Select
            label="Supplier *"
            value={header.supplierId}
            onChange={(e) => setHeader({ ...header, supplierId: e.target.value })}
            placeholder="Select supplier"
            options={suppliers.map((s) => ({ label: s.name, value: s._id }))}
          />
          <Input label="Supplier Invoice No." value={header.supplierInvoiceNumber}
            onChange={(e) => setHeader({ ...header, supplierInvoiceNumber: e.target.value })}
            placeholder="e.g., SUP-001" />
          <Input label="Date" type="date" value={header.date}
            onChange={(e) => setHeader({ ...header, date: e.target.value })} />
          <Select
            label="Payment Status"
            value={header.paymentStatus}
            onChange={(e) => setHeader({ ...header, paymentStatus: e.target.value as 'pending' | 'paid' })}
            options={[{ label: 'Pending', value: 'pending' }, { label: 'Paid', value: 'paid' }]}
          />
        </div>
      </div>

      {/* Items */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-6">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Items</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-700">
                <th className="text-left py-2 px-2 text-xs font-semibold text-slate-500 w-52">Product</th>
                <th className="text-right py-2 px-2 text-xs font-semibold text-slate-500 w-20">Qty</th>
                <th className="text-right py-2 px-2 text-xs font-semibold text-slate-500 w-28">Purchase Price</th>
                <th className="text-right py-2 px-2 text-xs font-semibold text-slate-500 w-16">GST%</th>
                <th className="text-right py-2 px-2 text-xs font-semibold text-slate-500 w-24">GST Amt</th>
                <th className="text-right py-2 px-2 text-xs font-semibold text-slate-500 w-28">Total</th>
                <th className="w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
              {items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-2 px-2">
                    <select
                      value={item.productId}
                      onChange={(e) => handleProductSelect(idx, e.target.value)}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm px-3 py-2 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
                    >
                      <option value="">Select product</option>
                      {products.map((p) => (
                        <option key={p._id} value={p._id}>{p.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 px-2">
                    <input type="number" min="1" value={item.quantity}
                      onChange={(e) => updateItemQty(idx, parseInt(e.target.value) || 1)}
                      className="w-full text-right rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm px-3 py-2 focus:ring-2 focus:ring-brand-500 outline-none" />
                  </td>
                  <td className="py-2 px-2">
                    <input type="number" min="0" step="0.01" value={item.price}
                      onChange={(e) => updateItemPrice(idx, parseFloat(e.target.value) || 0)}
                      className="w-full text-right rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm px-3 py-2 focus:ring-2 focus:ring-brand-500 outline-none" />
                  </td>
                  <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-400">{item.gstRate}%</td>
                  <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-400">{formatCurrency(item.gstAmount)}</td>
                  <td className="py-2 px-2 text-right font-medium text-slate-900 dark:text-white">{formatCurrency(item.total)}</td>
                  <td className="py-2 px-2">
                    {items.length > 1 && (
                      <button type="button" onClick={() => removeItem(idx)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button type="button" onClick={addItem}
          className="mt-4 flex items-center gap-1.5 text-sm text-brand-600 hover:text-brand-700 font-medium">
          <Plus size={16} /> Add Item
        </button>
      </div>

      {/* Totals */}
      <div className="flex flex-col sm:flex-row sm:items-start gap-6">
        <div className="flex-1">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Notes</label>
          <textarea value={header.notes} onChange={(e) => setHeader({ ...header, notes: e.target.value })}
            rows={3} className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-brand-500 outline-none resize-none" placeholder="Optional notes..." />
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-5 min-w-[240px]">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Subtotal</span><span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Total GST</span><span>{formatCurrency(totalGst)}</span>
            </div>
            <div className="border-t border-slate-100 dark:border-slate-700 pt-2 flex justify-between font-bold text-base text-slate-900 dark:text-white">
              <span>Grand Total</span><span>{formatCurrency(grandTotal)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
        <Button type="submit" loading={loading} leftIcon={<ShoppingCart size={15} />}>
          Save Purchase
        </Button>
      </div>
    </form>
  );
}
