'use client';

import { useEffect, useState, useCallback } from 'react';
import Button from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { isPushSupported, enablePushNotifications } from '@/lib/firebase/messaging';

/**
 * NotificationPrompt — a one-time, dismissible nudge to turn on push
 * notifications, so members don't have to dig into Settings → Notifications.
 *
 * It only appears when ALL of these hold:
 *  - The browser can actually do web push (`isPushSupported`).
 *  - The user hasn't decided yet (`Notification.permission === 'default'`) — we
 *    never re-ask people who already granted or explicitly blocked.
 *  - It hasn't been dismissed in the last 30 days.
 *  - On iOS, the app is installed to the Home Screen (Safari only allows web
 *    push from an installed PWA), otherwise enabling would silently fail.
 *
 * Clicking "Turn on" triggers the native permission request and registers the
 * FCM token via the same path as the Settings toggle.
 */

const DISMISS_KEY = 'rotaract_push_prompt_dismissed_at';
const DISMISS_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

export default function NotificationPrompt() {
  const { toast } = useToast();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    (async () => {
      // Only ask when the user hasn't already granted or blocked.
      if (typeof Notification === 'undefined' || Notification.permission !== 'default') {
        return;
      }
      if (!(await isPushSupported())) return;

      // iOS Safari only delivers web push from an installed (standalone) PWA.
      const ua = window.navigator.userAgent.toLowerCase();
      const isIos = /iphone|ipad|ipod/.test(ua) && !(window as any).MSStream;
      const isStandalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true;
      if (isIos && !isStandalone) return;

      // Respect a recent dismissal.
      const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || 0);
      if (dismissedAt && Date.now() - dismissedAt < DISMISS_TTL_MS) return;

      // Small delay so it doesn't slam in during first paint / navigation.
      timer = setTimeout(() => {
        if (!cancelled) setShow(true);
      }, 2500);
    })();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  const handleEnable = useCallback(async () => {
    setBusy(true);
    try {
      const token = await enablePushNotifications();
      if (token) {
        toast("Notifications on. We'll keep you posted.", 'success');
        // Let PushManager start surfacing foreground toasts immediately.
        window.dispatchEvent(new Event('rotaract:push-enabled'));
        setShow(false);
      } else if (typeof Notification !== 'undefined' && Notification.permission === 'denied') {
        toast('Notifications blocked. You can re-enable them in browser settings.', 'error');
        localStorage.setItem(DISMISS_KEY, String(Date.now()));
        setShow(false);
      } else {
        // User closed the native prompt without choosing — back off for now.
        localStorage.setItem(DISMISS_KEY, String(Date.now()));
        setShow(false);
      }
    } catch {
      toast("Couldn't enable notifications. Please try again.", 'error');
    } finally {
      setBusy(false);
    }
  }, [toast]);

  const handleDismiss = useCallback(() => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setShow(false);
  }, []);

  if (!show) return null;

  return (
    <section
      aria-label="Turn on notifications"
      className="fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+9rem)] z-[45] mx-auto max-w-sm rounded-2xl bg-white p-5 shadow-2xl animate-slide-up dark:bg-gray-800 lg:bottom-24 lg:left-auto lg:right-6"
    >
      <p className="font-display font-bold text-gray-900 dark:text-white">Turn on notifications</p>
      <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">
        Hear about new events, announcements and club news, even when the portal is closed.
      </p>
      <div className="mt-4 flex items-center gap-2">
        <Button size="sm" onClick={handleEnable} loading={busy} disabled={busy}>
          Turn on
        </Button>
        <Button size="sm" variant="ghost" onClick={handleDismiss} disabled={busy}>
          Not now
        </Button>
      </div>
    </section>
  );
}
