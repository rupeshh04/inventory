'use client';

import { useState, useEffect, FormEvent } from 'react';
import { ISupplier } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useGstLookup } from '@/lib/useGstLookup';
import { Loader2, CheckCircle2, AlertCircle, BadgeCheck } from 'lucide-react';
import toast from 'react-hot-toast';

interface SupplierFormProps {
  supplier?: ISupplier | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export function SupplierForm({ supplier, onSuccess, onCancel }: SupplierFormProps) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', gstin: '' });
  const [loading, setLoading] = useState(false);
  const { status: gstStatus, details: gstDetails, error: gstError, lookup: gstLookup, reset: gstReset } = useGstLookup();

  useEffect(() => {
    if (supplier) {
      setForm({
        name: supplier.name || '',
        email: supplier.email || '',
        phone: supplier.phone || '',
        address: supplier.address || '',
        gstin: supplier.gstin || '',
      });
    }
  }, [supplier]);

  // Auto-fill fields when GST lookup returns data
  useEffect(() => {
    if (gstStatus === 'success' && gstDetails) {
      const name = gstDetails.tradeName || gstDetails.legalName;
      const address = [gstDetails.address, gstDetails.state, gstDetails.pincode]
        .filter(Boolean)
        .join(', ');
      setForm((prev) => ({
        ...prev,
        ...(name && !prev.name ? { name } : {}),
        ...(address && !prev.address ? { address } : {}),
      }));
      if (name || address) toast.success('GST details auto-filled!');
      if (gstDetails.note) toast(gstDetails.note, { icon: 'ℹ️', duration: 5000 });
    }
  }, [gstStatus, gstDetails]);

  const handleGstinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toUpperCase();
    setForm((prev) => ({ ...prev, gstin: val }));
    gstLookup(val);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Name is required');
    setLoading(true);
    try {
      const url = supplier ? `/api/suppliers/${supplier._id}` : '/api/suppliers';
      const method = supplier ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save');
      toast.success(supplier ? 'Supplier updated!' : 'Supplier created!');
      onSuccess();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error');
    } finally {
      setLoading(false);
    }
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const gstIconRight = () => {
    if (gstStatus === 'loading') return <Loader2 size={14} className="animate-spin text-slate-400" />;
    if (gstStatus === 'success') return <CheckCircle2 size={14} className="text-emerald-500" />;
    if (gstStatus === 'error' || gstStatus === 'invalid') return <AlertCircle size={14} className="text-red-400" />;
    return null;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* GSTIN — first so auto-fill populates fields below */}
      <div>
        <label className="flex text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 items-center gap-1.5">
          <BadgeCheck size={14} className="text-brand-500" />
          GSTIN
          {gstStatus === 'loading' && (
            <span className="ml-1 text-xs text-slate-400 font-normal">Fetching details…</span>
          )}
          {gstStatus === 'success' && gstDetails?.legalName && (
            <span className="ml-1 text-xs text-emerald-600 font-normal">Verified ✓</span>
          )}
        </label>
        <div className="relative">
          <input
            value={form.gstin}
            onChange={handleGstinChange}
            placeholder="29ABCDE1234F1Z5"
            maxLength={15}
            className="w-full px-4 py-2.5 pr-10 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm transition focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent uppercase"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2">{gstIconRight()}</div>
        </div>
        {(gstStatus === 'error' || gstStatus === 'invalid') && gstError && (
          <p className="mt-1 text-xs text-red-500">{gstError}</p>
        )}
        {gstStatus === 'success' && gstDetails && (
          <div className="mt-2 p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 space-y-0.5">
            {gstDetails.legalName && <p><span className="font-semibold">Legal Name:</span> {gstDetails.legalName}</p>}
            {gstDetails.tradeName && gstDetails.tradeName !== gstDetails.legalName && (
              <p><span className="font-semibold">Trade Name:</span> {gstDetails.tradeName}</p>
            )}
            {gstDetails.businessType && <p><span className="font-semibold">Type:</span> {gstDetails.businessType}</p>}
            {gstDetails.state && <p><span className="font-semibold">State:</span> {gstDetails.state}</p>}
            {gstDetails.status && <p><span className="font-semibold">Status:</span> {gstDetails.status}</p>}
          </div>
        )}
      </div>

      <Input label="Supplier Name *" value={form.name} onChange={set('name')} placeholder="e.g., ABC Traders" required />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Email" type="email" value={form.email} onChange={set('email')} placeholder="supplier@email.com" />
        <Input label="Phone" value={form.phone} onChange={set('phone')} placeholder="+91 98765 43210" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Address</label>
        <textarea
          value={form.address}
          onChange={set('address')}
          rows={2}
          className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition resize-none"
          placeholder="Full address..."
        />
      </div>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>{supplier ? 'Update' : 'Add'} Supplier</Button>
      </div>
    </form>
  );
}
