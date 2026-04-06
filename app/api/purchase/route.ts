import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Purchase from '@/models/Purchase';
import Product from '@/models/Product';
import { getAuthUser } from '@/lib/auth';
import { generatePurchaseNumber } from '@/lib/invoiceNumber';

export async function GET(request: NextRequest) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');

  const total = await Purchase.countDocuments();
  const purchases = await Purchase.find()
    .populate('supplier', 'name')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  return NextResponse.json({ success: true, data: purchases, total });
}

export async function POST(request: NextRequest) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const body = await request.json();

  const { supplier, supplierName, supplierInvoiceNumber, items, subtotal, totalGst, grandTotal, paymentStatus, notes, date } = body;

  if (!items?.length) return NextResponse.json({ error: 'At least one item is required' }, { status: 400 });

  const purchaseNumber = await generatePurchaseNumber();

  // Update product quantities (stock IN)
  for (const item of items) {
    await Product.findByIdAndUpdate(item.productId, { $inc: { quantity: item.quantity } });
  }

  const purchase = await Purchase.create({
    purchaseNumber,
    date: date || new Date(),
    supplier,
    supplierName,
    supplierInvoiceNumber,
    items,
    subtotal,
    totalGst,
    grandTotal,
    paymentStatus: paymentStatus || 'pending',
    notes,
    createdBy: user.userId,
  });

  return NextResponse.json({ success: true, data: purchase }, { status: 201 });
}
