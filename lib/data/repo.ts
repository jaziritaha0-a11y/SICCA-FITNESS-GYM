import type {
  AppSettings,
  Booking,
  DemoData,
  Challenge,
  ChallengeEntry,
  ChatQuestion,
  Coach,
  Member,
  Order,
  Plan,
  Product,
  Slot,
  Space,
  StockMovement
} from './types';

export interface CrudRepository<T extends {id: string}> {
  list(): Promise<T[]>;
  getById(id: string): Promise<T | null>;
  create(input: T): Promise<T>;
  update(id: string, patch: Partial<T>): Promise<T>;
  remove(id: string): Promise<void>;
}

export interface SettingsRepository {
  get(): Promise<AppSettings>;
  update(patch: Partial<AppSettings>): Promise<AppSettings>;
}

export interface Repository {
  plans: CrudRepository<Plan>;
  spaces: CrudRepository<Space>;
  coaches: CrudRepository<Coach>;
  members: CrudRepository<Member>;
  slots: CrudRepository<Slot>;
  bookings: CrudRepository<Booking>;
  products: CrudRepository<Product>;
  orders: CrudRepository<Order>;
  stockMovements: CrudRepository<StockMovement>;
  challenges: CrudRepository<Challenge>;
  challengeEntries: CrudRepository<ChallengeEntry>;
  chatQuestions: CrudRepository<ChatQuestion>;
  settings: SettingsRepository;
  snapshot(): Promise<DemoData>;
  subscribe(listener: () => void): () => void;
  resetDemo(): Promise<void>;
}
