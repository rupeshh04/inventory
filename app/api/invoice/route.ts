import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Invoice from '@/models/Invoice';
import Product from '@/models/Product';
import { getAuthUser } from '@/lib/auth';
import { generateInvoiceNumber } from '@/lib/invoiceNumber';

export async function GET(request: NextRequest) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');
  const status = searchParams.get('status') || '';
  const search = searchParams.get('search') || '';

  const query: Record<string, unknown> = {};
  if (status) query.status = status;
  if (search) query.$or = [
    { invoiceNumber: { $regex: search, $options: 'i' } },
    { customerName: { $regex: search, $options: 'i' } },
  ];

  const total = await Invoice.countDocuments(query);
  const invoices = await Invoice.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  return NextResponse.json({ success: true, data: invoices, total });
}

export async function POST(request: NextRequest) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const body = await request.json();

  const { items } = body;
  if (!items?.length) return NextResponse.json({ error: 'At least one item is required' }, { status: 400 });

  // Check stock availability
  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product) return NextResponse.json({ error: `Product not found: ${item.productName}` }, { status: 404 });
    if (product.quantity < item.quantity) {
      return NextResponse.json(
        { error: `Insufficient stock for "${product.name}". Available: ${product.quantity}` },
        { status: 400 }
      );
    }
  }

  const invoiceNumber = await generateInvoiceNumber();

  // Deduct stock (stock OUT)
  for (const item of items) {
    await Product.findByIdAndUpdate(item.productId, { $inc: { quantity: -item.quantity } });
  }

  const invoice = await Invoice.create({
    ...body,
    invoiceNumber,
    createdBy: user.userId,
    companyName: body.companyName || process.env.NEXT_PUBLIC_COMPANY_NAME || 'My Company',
    companyGstin: body.companyGstin || process.env.NEXT_PUBLIC_COMPANY_GSTIN || '',
    companyAddress: body.companyAddress || process.env.NEXT_PUBLIC_COMPANY_ADDRESS || '',
  });

  return NextResponse.json({ success: true, data: invoice }, { status: 201 });
}
