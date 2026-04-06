import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Supplier from '@/models/Supplier';
import { getAuthUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const suppliers = await Supplier.find().sort({ name: 1 });
  return NextResponse.json({ success: true, data: suppliers });
}

export async function POST(request: NextRequest) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const body = await request.json();

  if (!body.name?.trim()) return NextResponse.json({ error: 'Name is required' }, { status: 400 });

  const supplier = await Supplier.create({
    name: body.name.trim(),
    email: body.email?.trim() || undefined,
    phone: body.phone?.trim() || undefined,
    address: body.address?.trim() || undefined,
    gstin: body.gstin?.trim().toUpperCase() || undefined,
  });
  return NextResponse.json({ success: true, data: supplier }, { status: 201 });
}
