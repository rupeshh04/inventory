import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import BusinessProfile from '@/models/BusinessProfile';
import { getAuthUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  let profile = await BusinessProfile.findOne();
  if (!profile) {
    profile = await BusinessProfile.create({ name: 'My Business' });
  }
  return NextResponse.json({ success: true, data: profile });
}

export async function PUT(request: NextRequest) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  await connectDB();
  const body = await request.json();

  const { name, gstin, address, email, phone, website, logoBase64, tagline } = body;

  if (!name?.trim()) {
    return NextResponse.json({ error: 'Business name is required' }, { status: 400 });
  }

  // Guard against excessively large logo payloads (~2 MB base64 limit)
  if (logoBase64 && logoBase64.length > 2_500_000) {
    return NextResponse.json({ error: 'Logo image is too large (max ~2 MB)' }, { status: 400 });
  }

  let profile = await BusinessProfile.findOne();
  if (!profile) {
    profile = await BusinessProfile.create({ name, gstin, address, email, phone, website, logoBase64, tagline });
  } else {
    profile.name = name.trim();
    profile.gstin = gstin?.trim() || '';
    profile.address = address?.trim() || '';
    profile.email = email?.trim() || '';
    profile.phone = phone?.trim() || '';
    profile.website = website?.trim() || '';
    profile.tagline = tagline?.trim() || '';
    if (logoBase64 !== undefined) profile.logoBase64 = logoBase64;
    await profile.save();
  }

  return NextResponse.json({ success: true, data: profile });
}
