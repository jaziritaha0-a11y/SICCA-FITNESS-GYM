import type {
  AppSettings,
  DemoData,
  Booking,
  Challenge,
  ChallengeEntry,
  ChatQuestion,
  Coach,
  Expense,
  Member,
  Order,
  Plan,
  Product,
  Purchase,
  Receipt,
  Slot,
  Space,
  StockMovement,
  Supplier
} from './types';
import type {CrudRepository, Repository, SettingsRepository} from './repo';
import {useDemoStore} from '@/lib/store/demo-store';

type CollectionKey = Exclude<keyof DemoData, 'settings'>;

const store = () => useDemoStore.getState();
const read = <T,>(key: CollectionKey) =>
  store().data[key] as unknown as T[];

function createCollection<T extends {id: string}>(
  key: CollectionKey
): CrudRepository<T> {
  return {
    async list() {
      return [...read<T>(key)];
    },
    async getById(id) {
      return read<T>(key).find((item) => item.id === id) ?? null;
    },
    async create(input) {
      store().setData((current) => ({
        ...current,
        [key]: [...(current[key] as unknown as T[]), input]
      }));
      return input;
    },
    async update(id, patch) {
      const current = read<T>(key);
      const existing = current.find((item) => item.id === id);
      if (!existing) {
        throw new Error(`${key}:${id} introuvable`);
      }
      const updated = {...existing, ...patch, id} as T;
      store().setData((data) => ({
        ...data,
        [key]: (data[key] as unknown as T[]).map((item) =>
          item.id === id ? updated : item
        )
      }));
      return updated;
    },
    async remove(id) {
      store().setData((current) => ({
        ...current,
        [key]: (current[key] as unknown as T[]).filter((item) => item.id !== id)
      }));
    }
  };
}

const settingsRepository: SettingsRepository = {
  async get() {
    return store().data.settings;
  },
  async update(patch) {
    const settings: AppSettings = {...store().data.settings, ...patch, id: 'app-settings'};
    store().setData((current) => ({...current, settings}));
    return settings;
  }
};

export const repository: Repository = {
  plans: createCollection<Plan>('plans'),
  spaces: createCollection<Space>('spaces'),
  coaches: createCollection<Coach>('coaches'),
  members: createCollection<Member>('members'),
  slots: createCollection<Slot>('slots'),
  bookings: createCollection<Booking>('bookings'),
  products: createCollection<Product>('products'),
  orders: createCollection<Order>('orders'),
  stockMovements: createCollection<StockMovement>('stockMovements'),
  challenges: createCollection<Challenge>('challenges'),
  challengeEntries: createCollection<ChallengeEntry>('challengeEntries'),
  chatQuestions: createCollection<ChatQuestion>('chatQuestions'),
  suppliers: createCollection<Supplier>('suppliers'),
  purchases: createCollection<Purchase>('purchases'),
  expenses: createCollection<Expense>('expenses'),
  receipts: createCollection<Receipt>('receipts'),
  settings: settingsRepository,
  snapshot() {
    return structuredClone(store().data);
  },
  subscribe(listener) {
    return useDemoStore.subscribe((state, previous) => {
      if (state.data !== previous.data || state.hydrated !== previous.hydrated) {
        listener();
      }
    });
  },
  async resetDemo() {
    store().resetDemo();
  }
};

export const localRepository = repository;
