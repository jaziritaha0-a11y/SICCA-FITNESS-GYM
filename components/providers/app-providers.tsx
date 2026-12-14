'use client';

import {MotionConfig} from 'framer-motion';
import {useEffect} from 'react';
import {ToastProvider} from '@/components/ui/toast';
import {DEMO_STORAGE_KEY, useDemoStore} from '@/lib/store/demo-store';
import {CART_STORAGE_KEY, useCartStore} from '@/lib/store/cart-store';

export function AppProviders({children}: {children: React.ReactNode}) {
  useEffect(() => {
    const hydrate = async () => {
      await Promise.all([
        useDemoStore.persist.rehydrate(),
        useCartStore.persist.rehydrate()
      ]);
      useDemoStore.getState().setHydrated(true);
      useCartStore.getState().setHydrated(true);
      if (!window.localStorage.getItem(DEMO_STORAGE_KEY)) {
        useDemoStore.getState().setData((current) => current);
      }
    };

    void hydrate();

    const onStorage = (event: StorageEvent) => {
      if (event.key === DEMO_STORAGE_KEY) {
        void useDemoStore.persist.rehydrate().then(() => {
          useDemoStore.getState().setHydrated(true);
        });
      }
      if (event.key === CART_STORAGE_KEY) {
        void useCartStore.persist.rehydrate().then(() => {
          useCartStore.getState().setHydrated(true);
        });
      }
    };

    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>{children}</ToastProvider>
    </MotionConfig>
  );
}
