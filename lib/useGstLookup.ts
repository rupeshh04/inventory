'use client';

import { useState, useCallback, useRef } from 'react';

export interface GstDetails {
  gstin: string;
  legalName: string;
  tradeName: string;
  address: string;
  state: string;
  pincode: string;
  status: string;
  businessType: string;
  note?: string;
}

export type GstLookupStatus = 'idle' | 'loading' | 'success' | 'error' | 'invalid';

export function useGstLookup() {
  const [status, setStatus] = useState<GstLookupStatus>('idle');
  const [details, setDetails] = useState<GstDetails | null>(null);
  const [error, setError] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const lookup = useCallback((gstin: string) => {
    const normalized = gstin.trim().toUpperCase();

    // Reset when input is cleared or too short
    if (normalized.length < 15) {
      setStatus('idle');
      setDetails(null);
      setError('');
      if (debounceRef.current) clearTimeout(debounceRef.current);
      return;
    }

    if (normalized.length > 15) {
      setStatus('invalid');
      setError('GSTIN must be exactly 15 characters');
      return;
    }

    // Debounce 600ms after user stops typing
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setStatus('loading');
      setError('');
      try {
        const res = await fetch(`/api/gst-lookup/${normalized}`);
        const data = await res.json();
        if (!res.ok) {
          setStatus('error');
          setError(data.error || 'Lookup failed');
          setDetails(null);
          return;
        }
        setDetails(data.data);
        setStatus('success');
      } catch {
        setStatus('error');
        setError('Network error. Try again.');
        setDetails(null);
      }
    }, 600);
  }, []);

  const reset = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setStatus('idle');
    setDetails(null);
    setError('');
  }, []);

  return { status, details, error, lookup, reset };
}
