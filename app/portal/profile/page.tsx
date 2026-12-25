'use client';

import PageHeader from '@/components/portal/PageHeader';
import { useToast } from '@/components/ui/Toast';
import ProfileForm from '@/components/portal/ProfileForm';

export default function ProfilePage() {
  const { toast } = useToast();

  return (
    <div className="max-w-5xl mx-auto page-enter">
    <div className="max-w-3xl space-y-8">
      <PageHeader title="My profile" subtitle="What other members see in the directory." />

      <ProfileForm
        onSuccess={() => {}}
        onToast={(message, type) => toast(message, type)}
      />
    </div>
    </div>
  );
}
