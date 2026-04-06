'use client';

import { PurchaseForm } from '@/components/purchase/PurchaseForm';

export default function NewPurchasePage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="page-title">New Purchase</h1>
        <p className="page-subtitle">Record incoming stock from a supplier</p>
      </div>
      <PurchaseForm />
    </div>
  );
}
