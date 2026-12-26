'use client';

import PageContainer from '@/components/portal/PageContainer';
import PageHeader from '@/components/portal/PageHeader';
import PortalSection from '@/components/portal/PortalSection';
import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/firebase/auth';
import { useTutorial } from '@/components/portal/tutorial';
import { useToast } from '@/components/ui/Toast';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import NotificationPreferences from '@/components/portal/NotificationPreferences';

export default function SettingsPage() {
  const { user, member, signOut } = useAuth();
  const { toast } = useToast();
  const { restart, isMemberComplete, isAdminComplete } = useTutorial();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      toast('Signed out successfully.', 'success');
    } catch {
      toast('Failed to sign out.', 'error');
      setSigningOut(false);
    }
  };

  const isBoard = member?.role === 'board' || member?.role === 'president' || member?.role === 'treasurer';
  const monthYear = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const facts = [
    { label: 'Role', value: member?.role || 'Member' },
    { label: 'Status', value: member?.status || 'Active' },
    ...(member?.joinedAt ? [{ label: 'Member since', value: monthYear(member.joinedAt) }] : []),
    ...(member?.status === 'alumni' && member.alumniSince ? [{ label: 'Alumni since', value: monthYear(member.alumniSince) }] : []),
  ];

  return (
    <PageContainer>
      <PageHeader title="Settings" subtitle="Your account, notifications and sign-in." />

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="space-y-4">
      <PortalSection
        title="Account"
        action={
          <Link href="/portal/profile" className="btn-sm btn-secondary">
            Edit profile
          </Link>
        }
      >
        <div className="flex items-center gap-4">
          <Avatar
            src={member?.photoURL || user?.photoURL || undefined}
            alt={member?.displayName || user?.displayName || '?'}
            size="lg"
          />
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 dark:text-white truncate">
              {member?.displayName || user?.displayName || 'Member'}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 truncate">{member?.email || user?.email}</p>
          </div>
        </div>
        <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-3">
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="text-sm text-gray-600 dark:text-gray-400">{f.label}</dt>
              <dd className="mt-0.5 font-medium capitalize text-gray-900 dark:text-white">{f.value}</dd>
            </div>
          ))}
        </dl>
      </PortalSection>

      <PortalSection title="Portal tour" description="A short walk through what you can do here.">
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" size="sm" onClick={() => restart('member')}>
            {isMemberComplete ? 'Replay' : 'Start'} the member tour
          </Button>
          {isBoard && (
            <Button variant="secondary" size="sm" onClick={() => restart('admin')}>
              {isAdminComplete ? 'Replay' : 'Start'} the board tour
            </Button>
          )}
        </div>
      </PortalSection>

      <PortalSection
        title="Sign out"
        description="You can sign back in anytime."
        action={
          <Button variant="secondary" size="sm" onClick={handleSignOut} disabled={signingOut}>
            {signingOut ? 'Signing out…' : 'Sign out'}
          </Button>
        }
      />
        </div>
        <div className="space-y-4">
      <PortalSection title="Notifications" description="Choose what the club sends you.">
        <NotificationPreferences />
      </PortalSection>

      {isBoard && member && (
        <PortalSection
          id="zoom-background"
          title="Zoom background"
          description="Your name and board title, for club calls. In Zoom, open Settings, then Backgrounds & Effects, and add this image. It updates by itself if your title changes."
          action={
            <a href="/api/portal/zoom-background?download=1" className="btn-sm btn-secondary">
              Download
            </a>
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/api/portal/zoom-background"
            alt={`Zoom background for ${member.displayName}`}
            width={1920}
            height={1080}
            loading="lazy"
            className="h-auto w-full max-w-xs rounded-xl bg-cranberry-900"
          />
        </PortalSection>
      )}

        </div>
      </div>
    </PageContainer>
  );
}
