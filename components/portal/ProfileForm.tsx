'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/lib/firebase/auth';
import { apiPatch, apiGet } from '@/hooks/useFirestore';
import { uploadFile, validateFile } from '@/lib/firebase/upload';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Avatar from '@/components/ui/Avatar';
import PhoneInput from '@/components/ui/PhoneInput';
import SelectWithOther from '@/components/ui/SelectWithOther';
import { toSelectOptions, DEFAULT_COMMITTEES, DEFAULT_OCCUPATIONS } from '@/lib/profileOptions';

interface ProfileFormProps {
  onSuccess?: () => void;
  onToast?: (message: string, type?: 'success' | 'error') => void;
}

export default function ProfileForm({ onSuccess, onToast }: ProfileFormProps) {
  const { member } = useAuth();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);

  const [committeeOpts, setCommitteeOpts] = useState(() => toSelectOptions(DEFAULT_COMMITTEES));
  const [occupationOpts, setOccupationOpts] = useState(() => toSelectOptions(DEFAULT_OCCUPATIONS));

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    bio: '',
    phone: '',
    linkedIn: '',
    committee: '',
    occupation: '',
    employer: '',
    whatsAppPhone: '',
    whatsAppSameAsPhone: false,
  });

  // Fetch admin-configured dropdown options
  useEffect(() => {
    apiGet('/api/portal/settings/profile-options')
      .then((data: { committees?: string[]; occupations?: string[] }) => {
        if (data.committees?.length) setCommitteeOpts(toSelectOptions(data.committees));
        if (data.occupations?.length) setOccupationOpts(toSelectOptions(data.occupations));
      })
      .catch(() => {/* keep defaults */});
  }, []);

  useEffect(() => {
    if (member) {
      setForm({
        firstName: member.firstName || '',
        lastName: member.lastName || '',
        bio: member.bio || '',
        phone: member.phone || '',
        linkedIn: member.linkedIn || '',
        committee: member.committee || '',
        occupation: member.occupation || '',
        employer: member.employer || '',
        whatsAppPhone: member.whatsAppPhone || '',
        whatsAppSameAsPhone: member.whatsAppSameAsPhone ?? false,
      });
    }
  }, [member]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiPatch('/api/portal/profile', {
        ...form,
        whatsAppPhone: form.whatsAppSameAsPhone ? '' : form.whatsAppPhone,
      });
      onToast?.('Profile updated!');
      onSuccess?.();
    } catch (err: any) {
      onToast?.(err.message || 'Failed to save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoChange = async () => {
    const file = photoRef.current?.files?.[0];
    if (!file || !member) return;
    const err = validateFile(file, { maxSizeMB: 5, allowedTypes: ['image/'] });
    if (err) { onToast?.(err, 'error'); return; }
    setUploading(true);
    try {
      const { url } = await uploadFile(file, 'profile-photos', member.id);
      await apiPatch('/api/portal/profile', { photoURL: url });
      onToast?.('Profile photo updated!');
    } catch (e: any) {
      onToast?.(e.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="p-card space-y-5 p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <Avatar src={member?.photoURL} alt={member?.displayName || ''} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-gray-900 dark:text-white">{member?.displayName}</p>
          <p className="truncate text-sm text-gray-600 dark:text-gray-400">{member?.email}</p>
        </div>
        <input type="file" ref={photoRef} accept="image/*" className="hidden" aria-label="Profile photo" onChange={handlePhotoChange} />
        <Button type="button" size="sm" variant="secondary" className="shrink-0" loading={uploading} onClick={() => photoRef.current?.click()}>
          Change photo
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Input label="First name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
        <Input label="Last name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
        <SelectWithOther
          label="Committee"
          options={committeeOpts}
          value={form.committee}
          onChange={(v) => setForm({ ...form, committee: v })}
          placeholder="Your committee"
        />
        <SelectWithOther
          label="Occupation"
          options={occupationOpts}
          value={form.occupation}
          onChange={(v) => setForm({ ...form, occupation: v })}
          placeholder="Your occupation"
        />
        <Input label="Employer" value={form.employer} onChange={(e) => setForm({ ...form, employer: e.target.value })} />
        <Input label="LinkedIn" type="url" value={form.linkedIn} onChange={(e) => setForm({ ...form, linkedIn: e.target.value })} placeholder="https://linkedin.com/in/..." />
        <PhoneInput label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
        <div className="lg:col-span-2">
          {!form.whatsAppSameAsPhone && (
            <PhoneInput label="WhatsApp, seen by the board" value={form.whatsAppPhone} onChange={(v) => setForm({ ...form, whatsAppPhone: v })} />
          )}
          <label className={`flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-gray-700 dark:text-gray-300 ${form.whatsAppSameAsPhone ? 'sm:mt-6' : ''}`}>
            <input
              type="checkbox"
              checked={form.whatsAppSameAsPhone}
              onChange={(e) => setForm({ ...form, whatsAppSameAsPhone: e.target.checked })}
              className="h-4 w-4 rounded accent-cranberry"
            />
            My WhatsApp is the same as my phone
          </label>
        </div>
      </div>

      <Textarea label="About you" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="What you do, and what brought you to the club" rows={3} />

      <Button type="submit" loading={saving}>Save changes</Button>
    </form>
  );
}
