import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/models/User';

export async function GET(request: NextRequest) {
  const payload = getAuthUser(request);
  if (!payload) {
    return NextResponse.json({ success: false, data: null });
  }

  await connectDB();
  const user = await User.findById(payload.userId).select('-password');
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: user });
}
