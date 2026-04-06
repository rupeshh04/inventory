import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';

// GSTIN format: 2-digit state code + 10-char PAN + 1-digit entity + Z + 1 check digit
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

// State codes map
const STATE_CODES: Record<string, string> = {
  '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh',
  '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi', '08': 'Rajasthan',
  '09': 'Uttar Pradesh', '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh',
  '13': 'Nagaland', '14': 'Manipur', '15': 'Mizoram', '16': 'Tripura',
  '17': 'Meghalaya', '18': 'Assam', '19': 'West Bengal', '20': 'Jharkhand',
  '21': 'Odisha', '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat',
  '26': 'Dadra & Nagar Haveli and Daman & Diu', '27': 'Maharashtra', '28': 'Andhra Pradesh',
  '29': 'Karnataka', '30': 'Goa', '31': 'Lakshadweep', '32': 'Kerala',
  '33': 'Tamil Nadu', '34': 'Puducherry', '35': 'Andaman & Nicobar Islands',
  '36': 'Telangana', '37': 'Andhra Pradesh (New)', '38': 'Ladakh',
  '97': 'Other Territory', '99': 'Centre Jurisdiction',
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ gstin: string }> }
) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { gstin } = await params;
  const normalized = gstin.trim().toUpperCase();

  if (!GSTIN_REGEX.test(normalized)) {
    return NextResponse.json({ error: 'Invalid GSTIN format' }, { status: 400 });
  }

  const apiKey = process.env.GST_API_KEY;

  // ── External lookup (requires GST_API_KEY env var) ──────────────────────────
  if (apiKey) {
    try {
      const res = await fetch(
        `https://sheet.gstincheck.co.in/check/${apiKey}/${normalized}`,
        { next: { revalidate: 86400 } } // cache 24h
      );
      if (res.ok) {
        const json = await res.json();
        if (json.flag && json.data) {
          const d = json.data;
          const addr = d.pradr?.addr;
          const addressParts = [
            addr?.bnm, addr?.bno, addr?.flno, addr?.st, addr?.loc,
            addr?.dst, addr?.stcd, addr?.pncd,
          ].filter(Boolean);

          return NextResponse.json({
            success: true,
            data: {
              gstin: normalized,
              legalName: d.lgnm || '',
              tradeName: d.tradeNam || d.lgnm || '',
              address: d.pradr?.adr || addressParts.join(', '),
              state: addr?.stcd || STATE_CODES[normalized.slice(0, 2)] || '',
              pincode: addr?.pncd || '',
              status: d.sts || '',
              businessType: d.ctb || '',
            },
          });
        }
      }
    } catch {
      // fall through to basic info
    }
  }

  // ── Fallback: return derived info from GSTIN structure ──────────────────────
  const stateCode = normalized.slice(0, 2);
  const pan = normalized.slice(2, 12);
  const entityTypeChar = pan[3]; // 4th char of PAN indicates entity type
  const entityMap: Record<string, string> = {
    P: 'Individual/Proprietor', C: 'Company', H: 'HUF', F: 'Firm',
    A: 'AOP', T: 'Trust / AOP / BOI', B: 'BOI', L: 'Local Authority',
    J: 'Artificial Juridical Person', G: 'Government',
  };

  return NextResponse.json({
    success: true,
    data: {
      gstin: normalized,
      legalName: '',
      tradeName: '',
      address: '',
      state: STATE_CODES[stateCode] || '',
      pincode: '',
      status: 'Unknown',
      businessType: entityMap[entityTypeChar] || '',
      note: apiKey
        ? 'External lookup failed – please verify manually'
        : 'Set GST_API_KEY in .env.local for full auto-fill. GSTIN structure parsed only.',
    },
  });
}
