export type AdminModule =
  | 'overview'
  | 'members'
  | 'plans'
  | 'shop'
  | 'bookings'
  | 'spaces'
  | 'coaches'
  | 'challenges'
  | 'questions'
  | 'purchases'
  | 'expenses'
  | 'profit'
  | 'receipts'
  | 'activityJournal'
  | 'exports'
  | 'settings';

export type AdminNotificationType =
  | 'booking'
  | 'stock'
  | 'expiry'
  | 'question';

export interface AdminNotification {
  id: string;
  type: AdminNotificationType;
  module: AdminModule;
  at: string;
  target: string;
  meta?: string;
}

export interface AdminSearchResult {
  id: string;
  module: AdminModule;
  label: string;
  meta: string;
  query: string;
}
