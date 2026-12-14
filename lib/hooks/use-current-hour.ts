'use client';

import {useSyncExternalStore} from 'react';

function subscribe(listener: () => void) {
  const timer = window.setInterval(listener, 60_000);
  return () => window.clearInterval(timer);
}

function getSnapshot() {
  return new Date().getHours();
}

function getServerSnapshot() {
  return 10;
}

export function useCurrentHour() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
