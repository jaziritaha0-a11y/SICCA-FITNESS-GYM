'use client';

import {useSyncExternalStore} from 'react';
import {SEED_DATA, type DemoData} from '@/lib/data';
import {useDemoStore} from '@/lib/store/demo-store';

function subscribe(listener: () => void) {
  return useDemoStore.subscribe(listener);
}

function getSnapshot(): DemoData {
  return useDemoStore.getState().data;
}

function getServerSnapshot(): DemoData {
  return SEED_DATA;
}

export function useDemoData(): DemoData {
  const hydrated = useDemoStore((state) => state.hydrated);
  const data = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Wait for localStorage rehydration before exposing live data so admin
  // modules never render stale seed data instead of the persisted store.
  return hydrated ? data : SEED_DATA;
}
