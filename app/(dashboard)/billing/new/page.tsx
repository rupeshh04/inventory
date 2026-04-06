'use client';

import { InvoiceForm } from '@/components/billing/InvoiceForm';

export default function NewInvoicePage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="page-title">New Invoice</h1>
        <p className="page-subtitle">Create a GST-compliant invoice</p>
      </div>
      <InvoiceForm />
    </div>
  );
}
