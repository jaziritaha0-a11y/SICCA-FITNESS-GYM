import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';
import type {DemoData} from '@/lib/data/types';
import {SEED_DATA} from '@/lib/data/seed';

export const DEMO_STORAGE_KEY = 'sicca-demo-v3';

const initialData = (): DemoData => structuredClone(SEED_DATA);

interface DemoStore {
  data: DemoData;
  hydrated: boolean;
  revision: number;
  setData: (updater: (current: DemoData) => DemoData) => void;
  setHydrated: (value: boolean) => void;
  resetDemo: () => void;
}

export const useDemoStore = create<DemoStore>()(
  persist(
    (set) => ({
      data: initialData(),
      hydrated: false,
      revision: 0,
      setData: (updater) =>
        set((state) => ({data: updater(state.data), revision: state.revision + 1})),
      setHydrated: (value) => set({hydrated: value}),
      resetDemo: () =>
        set((state) => ({
          data: initialData(),
          revision: state.revision + 1,
          hydrated: true
        }))
    }),
    {
      name: DEMO_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({data: state.data}),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      }
    }
  )
);
