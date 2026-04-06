import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Purchase from '@/models/Purchase';
import { getAuthUser } from '@/lib/auth';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const { id } = await params;
  const purchase = await Purchase.findById(id).populate('supplier');
  if (!purchase) return NextResponse.json({ error: 'Purchase not found' }, { status: 404 });

  return NextResponse.json({ success: true, data: purchase });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const { id } = await params;
  const { paymentStatus } = await request.json();

  const purchase = await Purchase.findByIdAndUpdate(id, { paymentStatus }, { new: true });
  if (!purchase) return NextResponse.json({ error: 'Purchase not found' }, { status: 404 });

  return NextResponse.json({ success: true, data: purchase });
}
