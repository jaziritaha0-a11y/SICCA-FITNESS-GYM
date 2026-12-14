'use client';

import {useSyncExternalStore} from 'react';

const TICK_MS = 20_000;

function subscribe(listener: () => void) {
  const timer = window.setInterval(listener, TICK_MS);
  return () => window.clearInterval(timer);
}

function getSnapshot() {
  return Math.floor(Date.now() / TICK_MS);
}

function getServerSnapshot() {
  return 0;
}

export function useCrowdTick() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
