'use client';

import PageContainer from '@/components/portal/PageContainer';
import PageHeader from '@/components/portal/PageHeader';
import { useToast } from '@/components/ui/Toast';
import ProfileForm from '@/components/portal/ProfileForm';

export default function ProfilePage() {
  const { toast } = useToast();

  return (
    <PageContainer>
      <PageHeader title="My profile" subtitle="What other members see in the directory." />

      <ProfileForm
        onSuccess={() => {}}
        onToast={(message, type) => toast(message, type)}
      />
    </PageContainer>
  );
}
