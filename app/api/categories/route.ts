import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Category from '@/models/Category';
import { getAuthUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const categories = await Category.find().sort({ name: 1 });
  return NextResponse.json({ success: true, data: categories });
}

export async function POST(request: NextRequest) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const body = await request.json();

  if (!body.name?.trim()) return NextResponse.json({ error: 'Name is required' }, { status: 400 });

  const exists = await Category.findOne({ name: { $regex: `^${body.name.trim()}$`, $options: 'i' } });
  if (exists) return NextResponse.json({ error: 'Category already exists' }, { status: 409 });

  const category = await Category.create({ name: body.name.trim(), description: body.description?.trim() });
  return NextResponse.json({ success: true, data: category }, { status: 201 });
}
