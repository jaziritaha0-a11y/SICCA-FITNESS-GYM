'use client';

import * as React from 'react';
import * as ToastPrimitive from '@radix-ui/react-toast';
import {useTranslations} from 'next-intl';
import {CheckCircle2, Info, TriangleAlert, X} from 'lucide-react';
import {cn} from '@/lib/utils';

type ToastVariant = 'default' | 'success' | 'destructive';

interface ToastOptions {
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastItem extends ToastOptions {
  id: number;
}

interface ToastContextValue {
  toast: (options: ToastOptions) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function useToast() {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

const variantStyles: Record<ToastVariant, string> = {
  default: 'border-border',
  success: 'border-success/40',
  destructive: 'border-destructive/50'
};

const variantIcons: Record<ToastVariant, React.ReactNode> = {
  default: <Info className="size-5 text-primary" />,
  success: <CheckCircle2 className="size-5 text-success" />,
  destructive: <TriangleAlert className="size-5 text-destructive" />
};

export function ToastProvider({children}: {children: React.ReactNode}) {
  const [items, setItems] = React.useState<ToastItem[]>([]);
  const counter = React.useRef(0);
  const t = useTranslations('common');

  const toast = React.useCallback((options: ToastOptions) => {
    counter.current += 1;
    setItems((current) => [...current, {...options, id: counter.current}]);
  }, []);

  const dismiss = React.useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const value = React.useMemo(() => ({toast}), [toast]);

  return (
    <ToastContext.Provider value={value}>
      <ToastPrimitive.Provider swipeDirection="right" duration={4800}>
        {children}
        {items.map((item) => (
          <ToastPrimitive.Root
            key={item.id}
            open
            onOpenChange={(open) => {
              if (!open) dismiss(item.id);
            }}
            duration={item.duration}
            className={cn(
              'group pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-md border bg-popover p-4 pe-10 text-popover-foreground shadow-panel',
              variantStyles[item.variant ?? 'default']
            )}
          >
            <span className="mt-0.5 shrink-0">
              {variantIcons[item.variant ?? 'default']}
            </span>
            <div className="space-y-1">
              <ToastPrimitive.Title className="text-sm font-semibold">
                {item.title}
              </ToastPrimitive.Title>
              {item.description ? (
                <ToastPrimitive.Description className="text-xs leading-relaxed text-muted-foreground">
                  {item.description}
                </ToastPrimitive.Description>
              ) : null}
            </div>
            <ToastPrimitive.Close className="absolute end-3 top-3 rounded-sm p-1 text-muted-foreground transition-colors hover:text-foreground">
              <X className="size-4" />
              <span className="sr-only">{t('close')}</span>
            </ToastPrimitive.Close>
          </ToastPrimitive.Root>
        ))}
        <ToastPrimitive.Viewport className="fixed bottom-0 end-0 z-[100] flex max-h-screen w-full flex-col gap-2 p-4 sm:max-w-sm" />
      </ToastPrimitive.Provider>
    </ToastContext.Provider>
  );
}
