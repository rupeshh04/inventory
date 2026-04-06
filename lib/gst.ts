export interface GstCalculation {
  subtotal: number;
  gstAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
}

export function calculateGst(price: number, quantity: number, gstRate: number, isIgst = false): GstCalculation {
  const subtotal = parseFloat((price * quantity).toFixed(2));
  const gstAmount = parseFloat(((subtotal * gstRate) / 100).toFixed(2));
  const igst = isIgst ? gstAmount : 0;
  const cgst = isIgst ? 0 : parseFloat((gstAmount / 2).toFixed(2));
  const sgst = isIgst ? 0 : parseFloat((gstAmount / 2).toFixed(2));
  const total = parseFloat((subtotal + gstAmount).toFixed(2));

  return { subtotal, gstAmount, cgst, sgst, igst, total };
}

export function calculateInvoiceTotals(
  items: Array<{
    price: number;
    quantity: number;
    gstRate: number;
    subtotal: number;
    gstAmount: number;
    cgst: number;
    sgst: number;
    igst: number;
    total: number;
  }>
) {
  const subtotal = parseFloat(items.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2));
  const totalGst = parseFloat(items.reduce((sum, item) => sum + item.gstAmount, 0).toFixed(2));
  const totalCgst = parseFloat(items.reduce((sum, item) => sum + item.cgst, 0).toFixed(2));
  const totalSgst = parseFloat(items.reduce((sum, item) => sum + item.sgst, 0).toFixed(2));
  const totalIgst = parseFloat(items.reduce((sum, item) => sum + item.igst, 0).toFixed(2));
  const grandTotal = parseFloat((subtotal + totalGst).toFixed(2));

  return { subtotal, totalGst, totalCgst, totalSgst, totalIgst, grandTotal };
}

export const GST_RATES: Array<{ label: string; value: number }> = [
  { label: '0%', value: 0 },
  { label: '5%', value: 5 },
  { label: '12%', value: 12 },
  { label: '18%', value: 18 },
  { label: '28%', value: 28 },
];

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount);
}
