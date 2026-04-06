'use client';

import { useState, useEffect, useRef, ChangeEvent } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IBusinessProfile } from '@/types';
import toast from 'react-hot-toast';
import { Building2, Mail, Phone, Globe, MapPin, BadgeCheck, ImagePlus, Trash2 } from 'lucide-react';

export default function SettingsPage() {
  const [profile, setProfile] = useState<IBusinessProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    name: '',
    gstin: '',
    address: '',
    email: '',
    phone: '',
    website: '',
    tagline: '',
    logoBase64: '',
  });

  useEffect(() => {
    fetch('/api/business-profile')
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          const p: IBusinessProfile = d.data;
          setProfile(p);
          setForm({
            name: p.name || '',
            gstin: p.gstin || '',
            address: p.address || '',
            email: p.email || '',
            phone: p.phone || '',
            website: p.website || '',
            tagline: p.tagline || '',
            logoBase64: p.logoBase64 || '',
          });
        }
      })
      .catch(() => toast.error('Failed to load business profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleLogoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Logo must be under 2 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, logoBase64: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error('Business name is required');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/business-profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save');
      setProfile(data.data);
      toast.success('Business profile saved!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error saving profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Business Profile</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          This information appears on every invoice &amp; bill you generate.
        </p>
      </div>

      {/* Logo */}
      <Card>
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <ImagePlus size={16} /> Business Logo
        </h2>
        <div className="flex items-center gap-5">
          <div className="w-24 h-24 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden bg-slate-50 dark:bg-slate-800/50 flex-shrink-0">
            {form.logoBase64 ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.logoBase64} alt="Business logo" className="w-full h-full object-contain" />
            ) : (
              <Building2 size={32} className="text-slate-300 dark:text-slate-600" />
            )}
          </div>
          <div className="space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="hidden"
              onChange={handleLogoChange}
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<ImagePlus size={14} />}
              onClick={() => fileInputRef.current?.click()}
            >
              Upload Logo
            </Button>
            {form.logoBase64 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={<Trash2 size={14} />}
                onClick={() => setForm((p) => ({ ...p, logoBase64: '' }))}
                className="text-red-500 hover:text-red-600"
              >
                Remove
              </Button>
            )}
            <p className="text-xs text-slate-400">PNG, JPG, WEBP or SVG · max 2 MB</p>
          </div>
        </div>
      </Card>

      {/* Business Details */}
      <Card>
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Building2 size={16} /> Business Details
        </h2>
        <div className="space-y-4">
          <Input
            label="Business Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Acme Traders"
            leftIcon={<Building2 size={15} />}
          />
          <Input
            label="Tagline / Slogan"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            placeholder="e.g. Quality you can trust"
          />
          <Input
            label="GSTIN"
            value={form.gstin}
            onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
            placeholder="29ABCDE1234F1Z5"
            leftIcon={<BadgeCheck size={15} />}
          />
          <Input
            label="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="123, Main Street, City, State – 560001"
            leftIcon={<MapPin size={15} />}
          />
        </div>
      </Card>

      {/* Contact Details */}
      <Card>
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Mail size={16} /> Contact Details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="info@yourbusiness.com"
            leftIcon={<Mail size={15} />}
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 98765 43210"
            leftIcon={<Phone size={15} />}
          />
          <div className="sm:col-span-2">
            <Input
              label="Website"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://yourbusiness.com"
              leftIcon={<Globe size={15} />}
            />
          </div>
        </div>
      </Card>

      {/* Preview Banner */}
      {(form.name || form.logoBase64) && (
        <Card className="p-0 overflow-hidden">
          <div className="bg-brand-600 text-white px-6 py-5">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-brand-200 mb-3">Invoice Preview</p>
            <div className="flex items-start gap-4">
              {form.logoBase64 && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={form.logoBase64}
                  alt="logo preview"
                  className="w-14 h-14 rounded-lg object-contain bg-white/10 p-1 flex-shrink-0"
                />
              )}
              <div>
                <h3 className="text-xl font-bold">{form.name || 'Business Name'}</h3>
                {form.tagline && <p className="text-brand-200 text-xs mt-0.5">{form.tagline}</p>}
                {form.gstin && <p className="text-brand-200 text-sm mt-1">GSTIN: {form.gstin}</p>}
                {form.address && <p className="text-brand-200 text-sm">{form.address}</p>}
                <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-1">
                  {form.email && <p className="text-brand-200 text-xs">{form.email}</p>}
                  {form.phone && <p className="text-brand-200 text-xs">{form.phone}</p>}
                  {form.website && <p className="text-brand-200 text-xs">{form.website}</p>}
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Save */}
      <div className="flex justify-end pb-6">
        <Button onClick={handleSave} loading={saving} size="lg">
          Save Profile
        </Button>
      </div>
    </div>
  );
}
