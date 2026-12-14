'use client';

import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';

export const CART_STORAGE_KEY = 'sicca-cart-v1';

export interface CartLine {
  productId: string;
  quantity: number;
}

interface CartStore {
  items: CartLine[];
  hydrated: boolean;
  setHydrated: (value: boolean) => void;
  add: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      hydrated: false,
      setHydrated: (value) => set({hydrated: value}),
      add: (productId, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((item) => item.productId === productId);
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.productId === productId
                  ? {...item, quantity: item.quantity + quantity}
                  : item
              )
            };
          }
          return {items: [...state.items, {productId, quantity}]};
        }),
      setQuantity: (productId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.productId !== productId)
              : state.items.map((item) =>
                  item.productId === productId ? {...item, quantity} : item
                )
        })),
      remove: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId)
        })),
      clear: () => set({items: []})
    }),
    {
      name: CART_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({items: state.items}),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      }
    }
  )
);
