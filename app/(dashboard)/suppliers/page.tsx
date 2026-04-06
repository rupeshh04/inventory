'use client';

import { useEffect, useState, useCallback } from 'react';
import { ISupplier } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { SupplierForm } from '@/components/suppliers/SupplierForm';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { formatDate, truncate } from '@/lib/utils';
import { Plus, Pencil, Trash2, Truck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<ISupplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editSupplier, setEditSupplier] = useState<ISupplier | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(() => {
    setLoading(true);
    fetch('/api/suppliers')
      .then((r) => r.json())
      .then((d) => { if (d.success) setSuppliers(d.data); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/suppliers/${deleteId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success('Supplier deleted');
      setDeleteId(null);
      fetchData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Suppliers</h1>
          <p className="page-subtitle">{suppliers.length} suppliers</p>
        </div>
        <Button onClick={() => { setEditSupplier(null); setModalOpen(true); }} leftIcon={<Plus size={15} />}>
          Add Supplier
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 overflow-hidden">
        {loading ? (
          <LoadingSpinner fullPage />
        ) : suppliers.length === 0 ? (
          <div className="py-16 text-center">
            <Truck size={40} className="mx-auto text-slate-300 mb-3" />
            <p className="text-slate-500">No suppliers yet</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-100 dark:border-slate-700">
              <tr>
                <th className="table-header">Name</th>
                <th className="table-header">Phone</th>
                <th className="table-header">Email</th>
                <th className="table-header">GSTIN</th>
                <th className="table-header">Address</th>
                <th className="table-header">Created</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((sup) => (
                <tr key={sup._id} className="table-row">
                  <td className="table-cell font-medium text-slate-900 dark:text-white">{sup.name}</td>
                  <td className="table-cell text-slate-600 dark:text-slate-300">{sup.phone || '—'}</td>
                  <td className="table-cell text-slate-500">{sup.email || '—'}</td>
                  <td className="table-cell">
                    {sup.gstin ? (
                      <span className="text-xs font-mono bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded">{sup.gstin}</span>
                    ) : '—'}
                  </td>
                  <td className="table-cell text-slate-500">{sup.address ? truncate(sup.address, 30) : '—'}</td>
                  <td className="table-cell text-slate-400">{formatDate(sup.createdAt)}</td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1">
                      <button onClick={() => { setEditSupplier(sup); setModalOpen(true); }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20 transition">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => setDeleteId(sup._id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editSupplier ? 'Edit Supplier' : 'Add Supplier'} size="md">
        <SupplierForm supplier={editSupplier} onSuccess={() => { setModalOpen(false); fetchData(); }} onCancel={() => setModalOpen(false)} />
      </Modal>

      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Supplier" size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="danger" loading={deleting} onClick={handleDelete}>Delete</Button>
          </>
        }>
        <p className="text-sm text-slate-600 dark:text-slate-400">Delete this supplier? Existing purchase records will be unaffected.</p>
      </Modal>
    </div>
  );
}
