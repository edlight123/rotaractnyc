'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Notice, NOTICE_POSITION } from '@/components/ui/Toast';

const MESSAGES: Record<string, { text: string; tone: 'success' | 'error' }> = {
  '1': { text: "You're subscribed! Thanks for joining our newsletter.", tone: 'success' },
  unsubscribed: { text: "You've been unsubscribed. You won't get any more newsletter emails from us.", tone: 'success' },
  invalid: { text: 'That confirmation link is invalid or has already been used.', tone: 'error' },
  error: { text: 'Something went wrong confirming your subscription. Please try again.', tone: 'error' },
};

function Banner() {
  const params = useSearchParams();
  const key = params.get('subscribed');
  const [dismissed, setDismissed] = useState(false);

  if (!key || dismissed) return null;
  const msg = MESSAGES[key];
  if (!msg) return null;

  // Floats like every other notice: in the page flow it sat behind the fixed menu.
  return (
    <div className={NOTICE_POSITION}>
      <Notice variant={msg.tone} onDismiss={() => setDismissed(true)}>
        {msg.text}
      </Notice>
    </div>
  );
}

export default function NewsletterConfirmBanner() {
  return (
    <Suspense fallback={null}>
      <Banner />
    </Suspense>
  );
}
