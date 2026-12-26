'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { CircleCheck, CircleAlert, Info, TriangleAlert, X } from 'lucide-react';

// ─── Types ───
export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ToastContextType {
  toasts: Toast[];
  toast: (message: string, variant?: ToastVariant) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextType>({
  toasts: [],
  toast: () => {},
  dismiss: () => {},
});

// ─── Provider ───
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback((message: string, variant: ToastVariant = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => dismiss(id), 4000);
  }, [dismiss]);

  return (
    <ToastContext.Provider value={{ toasts, toast, dismiss }}>
      {children}
      {/* Clears the mobile tab bar; centred on larger screens so it never covers Ask Sandra. */}
      <div className={NOTICE_POSITION}>
        {toasts.map((t) => (
          <Notice key={t.id} variant={t.variant} onDismiss={() => dismiss(t.id)}>
            {t.message}
          </Notice>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// ─── Hook ───
export function useToast() {
  return useContext(ToastContext);
}

// ─── Notice ───
export const NOTICE_POSITION =
  'pointer-events-none fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] z-[10001] mx-auto flex max-w-md flex-col gap-2 lg:bottom-6';

const ICONS = { success: CircleCheck, error: CircleAlert, info: Info, warning: TriangleAlert };

const ICON_COLORS: Record<ToastVariant, string> = {
  success: 'text-emerald-400 dark:text-emerald-700',
  error: 'text-red-400 dark:text-red-700',
  info: 'text-azure-300 dark:text-azure-700',
  warning: 'text-gold-400 dark:text-gold-800',
};

/** One quiet surface for every message. Only the icon carries the tone. */
export function Notice({
  variant,
  onDismiss,
  children,
}: {
  variant: ToastVariant;
  onDismiss: () => void;
  children: ReactNode;
}) {
  const Icon = ICONS[variant];
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className="pointer-events-auto flex items-start gap-3 rounded-2xl bg-gray-900 py-2 pl-4 pr-2 text-sm font-medium text-white shadow-xl animate-slide-up dark:bg-gray-100 dark:text-gray-900"
    >
      <Icon aria-hidden="true" className={`mt-2 h-5 w-5 shrink-0 ${ICON_COLORS[variant]}`} />
      <span className="min-w-0 flex-1 py-2">{children}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-gray-300 transition-colors hover:bg-white/10 hover:text-white dark:text-gray-600 dark:hover:bg-gray-200 dark:hover:text-gray-900"
      >
        <X aria-hidden="true" className="h-4 w-4" />
      </button>
    </div>
  );
}
