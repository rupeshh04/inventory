'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { IProduct, InvoiceFormItem } from '@/types';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { calculateGst, calculateInvoiceTotals, formatCurrency } from '@/lib/gst';
import { formatDateInput } from '@/lib/utils';
import { Plus, Trash2, FileText, Eye } from 'lucide-react';
import { Loader2, CheckCircle2, AlertCircle, BadgeCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { IBusinessProfile } from '@/types';
import { useGstLookup } from '@/lib/useGstLookup';

export function InvoiceForm() {
  const router = useRouter();
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [businessProfile, setBusinessProfile] = useState<IBusinessProfile | null>(null);
  const { status: gstStatus, details: gstDetails, error: gstError, lookup: gstLookup } = useGstLookup();

  const [header, setHeader] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    customerAddress: '',
    customerGstin: '',
    customerPan: '',
    customerState: '',
    contactPerson: '',
    placeOfSupply: '',
    date: formatDateInput(),
    dueDate: '',
    poNumber: '',
    poDate: '',
    accountManager: '',
    paymentReceived: 0,
    isIgst: false,
    notes: '',
    termsAndConditions: '',
    status: 'draft' as 'draft' | 'sent' | 'paid',
  });

  const [items, setItems] = useState<InvoiceFormItem[]>([
    { productId: '', productName: '', hsnCode: '', quantity: 1, unit: 'pcs', price: 0, gstRate: 18, subtotal: 0, gstAmount: 0, cgst: 0, sgst: 0, igst: 0, total: 0 },
  ]);

  useEffect(() => {
    fetch('/api/products?limit=200')
      .then((r) => r.json())
      .then((d) => { if (d.success) setProducts(d.data); });
    fetch('/api/business-profile')
      .then((r) => r.json())
      .then((d) => { if (d.success) setBusinessProfile(d.data); });
  }, []);

  // Auto-fill customer fields when GST lookup succeeds
  useEffect(() => {
    if (gstStatus === 'success' && gstDetails) {
      const name = gstDetails.tradeName || gstDetails.legalName;
      const address = [gstDetails.address, gstDetails.state, gstDetails.pincode]
        .filter(Boolean)
        .join(', ');
      setHeader((prev) => ({
        ...prev,
        ...(name && !prev.customerName ? { customerName: name } : {}),
        ...(address && !prev.customerAddress ? { customerAddress: address } : {}),
      }));
      if (name || address) toast.success('Customer GST details auto-filled!');
      if (gstDetails.note) toast(gstDetails.note, { icon: 'ℹ️', duration: 5000 });
    }
  }, [gstStatus, gstDetails]);

  const handleCustomerGstinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toUpperCase();
    setHeader((prev) => ({ ...prev, customerGstin: val }));
    gstLookup(val);
  };

  const handleProductSelect = (idx: number, productId: string) => {
    const product = products.find((p) => p._id === productId);
    if (!product) return;
    const calc = calculateGst(product.price, items[idx].quantity, product.gstRate, header.isIgst);
    setItems((prev) => prev.map((item, i) =>
      i === idx
        ? { ...item, productId, productName: product.name, price: product.price, unit: product.unit, gstRate: product.gstRate, ...calc }
        : item
    ));
  };

  const updateQty = (idx: number, qty: number) => {
    setItems((prev) => prev.map((item, i) => {
      if (i !== idx) return item;
      const calc = calculateGst(item.price, qty, item.gstRate, header.isIgst);
      return { ...item, quantity: qty, ...calc };
    }));
  };

  const updatePrice = (idx: number, price: number) => {
    setItems((prev) => prev.map((item, i) => {
      if (i !== idx) return item;
      const calc = calculateGst(price, item.quantity, item.gstRate, header.isIgst);
      return { ...item, price, ...calc };
    }));
  };

  const updateHsn = (idx: number, hsnCode: string) => {
    setItems((prev) => prev.map((item, i) => i === idx ? { ...item, hsnCode } : item));
  };

  const addItem = () =>
    setItems((prev) => [...prev, { productId: '', productName: '', hsnCode: '', quantity: 1, unit: 'pcs', price: 0, gstRate: 18, subtotal: 0, gstAmount: 0, cgst: 0, sgst: 0, igst: 0, total: 0 }]);

  const removeItem = (idx: number) => setItems((prev) => prev.filter((_, i) => i !== idx));

  const totals = calculateInvoiceTotals(items);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!header.customerName.trim()) return toast.error('Customer name is required');
    if (items.some((i) => !i.productId)) return toast.error('Please select all products');

    setLoading(true);
    try {
      const res = await fetch('/api/invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...header,
          items,
          ...totals,
          companyName: businessProfile?.name || 'My Business',
          companyGstin: businessProfile?.gstin || '',
          companyPan: businessProfile?.pan || '',
          companyAddress: businessProfile?.address || '',
          companyEmail: businessProfile?.email || '',
          companyPhone: businessProfile?.phone || '',
          companyWebsite: businessProfile?.website || '',
          companyLogo: businessProfile?.logoBase64 || '',
          companyTagline: businessProfile?.tagline || '',
          termsAndConditions: header.termsAndConditions || businessProfile?.termsAndConditions || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create invoice');
      toast.success(`Invoice ${data.data.invoiceNumber} created!`);
      router.push(`/billing/${data.data._id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error creating invoice');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Customer Details */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-6">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <FileText size={16} /> Bill To (Buyer Details)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Input label="Customer Name *" value={header.customerName}
            onChange={(e) => setHeader({ ...header, customerName: e.target.value })}
            placeholder="Customer / company name" required />
          <Input label="Contact Person" value={header.contactPerson}
            onChange={(e) => setHeader({ ...header, contactPerson: e.target.value })}
            placeholder="Billing contact person" />
          <Input label="Phone" value={header.customerPhone}
            onChange={(e) => setHeader({ ...header, customerPhone: e.target.value })}
            placeholder="+91 98765 43210" />
          <Input label="Email" type="email" value={header.customerEmail}
            onChange={(e) => setHeader({ ...header, customerEmail: e.target.value })}
            placeholder="customer@email.com" />
          <Input label="PAN" value={header.customerPan}
            onChange={(e) => setHeader({ ...header, customerPan: e.target.value.toUpperCase() })}
            placeholder="AABCT6893J" maxLength={10} />
          <Input label="State" value={header.customerState}
            onChange={(e) => setHeader({ ...header, customerState: e.target.value })}
            placeholder="e.g. Haryana ( 06 )" />

          {/* GSTIN with auto-lookup */}
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="flex text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 items-center gap-1.5">
              <BadgeCheck size={14} className="text-brand-500" />
              GSTIN
              {gstStatus === 'loading' && (
                <span className="ml-1 text-xs text-slate-400 font-normal">Fetching…</span>
              )}
              {gstStatus === 'success' && gstDetails?.legalName && (
                <span className="ml-1 text-xs text-emerald-600 font-normal">Verified ✓</span>
              )}
            </label>
            <div className="relative">
              <input
                value={header.customerGstin}
                onChange={handleCustomerGstinChange}
                placeholder="29ABCDE1234F1Z5"
                maxLength={15}
                className="w-full px-4 py-2.5 pr-10 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm transition focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent uppercase"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                {gstStatus === 'loading' && <Loader2 size={14} className="animate-spin text-slate-400" />}
                {gstStatus === 'success' && <CheckCircle2 size={14} className="text-emerald-500" />}
                {(gstStatus === 'error' || gstStatus === 'invalid') && <AlertCircle size={14} className="text-red-400" />}
              </div>
            </div>
            {(gstStatus === 'error' || gstStatus === 'invalid') && gstError && (
              <p className="mt-1 text-xs text-red-500">{gstError}</p>
            )}
            {gstStatus === 'success' && gstDetails && (gstDetails.legalName || gstDetails.businessType || gstDetails.state) && (
              <div className="mt-2 p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 space-y-0.5">
                {gstDetails.legalName && <p><span className="font-semibold">Legal Name:</span> {gstDetails.legalName}</p>}
                {gstDetails.businessType && <p><span className="font-semibold">Type:</span> {gstDetails.businessType}</p>}
                {gstDetails.state && <p><span className="font-semibold">State:</span> {gstDetails.state} · {gstDetails.status}</p>}
              </div>
            )}
          </div>

          <Input label="Place of Supply" value={header.placeOfSupply}
            onChange={(e) => setHeader({ ...header, placeOfSupply: e.target.value })}
            placeholder="e.g. Haryana ( 06 )" />
          <div className="sm:col-span-2 lg:col-span-3">
            <Input label="Address" value={header.customerAddress}
              onChange={(e) => setHeader({ ...header, customerAddress: e.target.value })}
              placeholder="Customer address" />
          </div>
        </div>
      </div>

      {/* Invoice Details */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-6">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Invoice Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Input label="Invoice Date" type="date" value={header.date}
            onChange={(e) => setHeader({ ...header, date: e.target.value })} />
          <Input label="Due Date" type="date" value={header.dueDate}
            onChange={(e) => setHeader({ ...header, dueDate: e.target.value })} />
          <Select label="Status" value={header.status}
            onChange={(e) => setHeader({ ...header, status: e.target.value as 'draft' | 'sent' | 'paid' })}
            options={[{ label: 'Draft', value: 'draft' }, { label: 'Sent', value: 'sent' }, { label: 'Paid', value: 'paid' }]} />
          <Input label="P.O. Number" value={header.poNumber}
            onChange={(e) => setHeader({ ...header, poNumber: e.target.value })}
            placeholder="Purchase order number" />
          <Input label="P.O. Date" type="date" value={header.poDate}
            onChange={(e) => setHeader({ ...header, poDate: e.target.value })} />
          <Input label="Account Manager" value={header.accountManager}
            onChange={(e) => setHeader({ ...header, accountManager: e.target.value })}
            placeholder="Sales / account manager" />
          <div className="flex items-center gap-3 pt-6">
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" checked={header.isIgst}
                onChange={(e) => setHeader({ ...header, isIgst: e.target.checked })}
                className="sr-only peer" />
              <div className="w-10 h-5 bg-slate-200 peer-focus:ring-2 peer-focus:ring-brand-500 rounded-full peer peer-checked:after:translate-x-5 after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-600" />
            </label>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {header.isIgst ? 'IGST (Inter-state)' : 'CGST + SGST (Intra-state)'}
            </span>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-6">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Line Items</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-700">
                <th className="text-left py-2 px-2 text-xs font-semibold text-slate-500">Product / Service</th>
                <th className="text-left py-2 px-2 text-xs font-semibold text-slate-500 w-24">HSN/SAC</th>
                <th className="text-right py-2 px-2 text-xs font-semibold text-slate-500 w-16">Qty</th>
                <th className="text-right py-2 px-2 text-xs font-semibold text-slate-500 w-28">Rate</th>
                <th className="text-right py-2 px-2 text-xs font-semibold text-slate-500 w-28">Taxable Value</th>
                {header.isIgst ? (
                  <th className="text-right py-2 px-2 text-xs font-semibold text-slate-500 w-32">IGST</th>
                ) : (
                  <>
                    <th className="text-right py-2 px-2 text-xs font-semibold text-slate-500 w-24">CGST</th>
                    <th className="text-right py-2 px-2 text-xs font-semibold text-slate-500 w-24">SGST</th>
                  </>
                )}
                <th className="text-right py-2 px-2 text-xs font-semibold text-slate-500 w-28">Total</th>
                <th className="w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
              {items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-2 px-2">
                    <select value={item.productId} onChange={(e) => handleProductSelect(idx, e.target.value)}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm px-3 py-2 focus:ring-2 focus:ring-brand-500 outline-none">
                      <option value="">Select product</option>
                      {products.map((p) => (
                        <option key={p._id} value={p._id}>{p.name} (Stock: {p.quantity})</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 px-2">
                    <input value={item.hsnCode || ''} onChange={(e) => updateHsn(idx, e.target.value)}
                      placeholder="HSN/SAC"
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm px-2 py-2 focus:ring-2 focus:ring-brand-500 outline-none text-slate-900 dark:text-white" />
                  </td>
                  <td className="py-2 px-2">
                    <input type="number" min="1" value={item.quantity}
                      onChange={(e) => updateQty(idx, parseInt(e.target.value) || 1)}
                      className="w-full text-right rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm px-2 py-2 focus:ring-2 focus:ring-brand-500 outline-none text-slate-900 dark:text-white" />
                  </td>
                  <td className="py-2 px-2">
                    <input type="number" min="0" step="0.01" value={item.price}
                      onChange={(e) => updatePrice(idx, parseFloat(e.target.value) || 0)}
                      className="w-full text-right rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm px-2 py-2 focus:ring-2 focus:ring-brand-500 outline-none text-slate-900 dark:text-white" />
                  </td>
                  <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-400">{formatCurrency(item.subtotal)}</td>
                  {header.isIgst ? (
                    <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-400">
                      <span className="text-xs text-slate-400">{item.gstRate}% </span>{formatCurrency(item.igst)}
                    </td>
                  ) : (
                    <>
                      <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-400">
                        <span className="text-xs text-slate-400">{item.gstRate / 2}% </span>{formatCurrency(item.cgst)}
                      </td>
                      <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-400">
                        <span className="text-xs text-slate-400">{item.gstRate / 2}% </span>{formatCurrency(item.sgst)}
                      </td>
                    </>
                  )}
                  <td className="py-2 px-2 text-right font-semibold text-slate-900 dark:text-white">{formatCurrency(item.total)}</td>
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
      <div className="flex flex-col sm:flex-row gap-6 items-start">
        <div className="flex-1 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Terms &amp; Conditions</label>
            <textarea value={header.termsAndConditions} onChange={(e) => setHeader({ ...header, termsAndConditions: e.target.value })}
              rows={4} className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-brand-500 outline-none resize-none"
              placeholder="# Jurisdiction, # Payment terms, etc." />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Notes / Remarks</label>
            <textarea value={header.notes} onChange={(e) => setHeader({ ...header, notes: e.target.value })}
              rows={2} className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-brand-500 outline-none resize-none"
              placeholder="Any additional notes..." />
          </div>
          <div>
            <Input label="Payment Received (₹)" type="number" min="0" step="0.01"
              value={String(header.paymentReceived)}
              onChange={(e) => setHeader({ ...header, paymentReceived: parseFloat(e.target.value) || 0 })}
              placeholder="0.00" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-5 min-w-[260px]">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Taxable Amount</span><span>{formatCurrency(totals.subtotal)}</span>
            </div>
            {header.isIgst ? (
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Add : IGST</span><span>{formatCurrency(totals.totalIgst)}</span>
              </div>
            ) : (
              <>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Add : CGST</span><span>{formatCurrency(totals.totalCgst)}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Add : SGST</span><span>{formatCurrency(totals.totalSgst)}</span>
                </div>
              </>
            )}
            <div className="flex justify-between text-slate-500 dark:text-slate-400 text-xs">
              <span>Total Tax</span><span>{formatCurrency(totals.totalGst)}</span>
            </div>
            <div className="border-t border-slate-100 dark:border-slate-700 pt-2 flex justify-between font-bold text-base text-slate-900 dark:text-white">
              <span>Total Amount After Tax</span><span>{formatCurrency(totals.grandTotal)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
        <Button type="submit" loading={loading} leftIcon={<Eye size={15} />}>
          Create Invoice
        </Button>
      </div>
    </form>
  );
}
