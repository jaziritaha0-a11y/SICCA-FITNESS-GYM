export type ID = string;

export interface LocalizedText {
  fr: string;
  ar: string;
}

export interface LocalizedList {
  fr: string[];
  ar: string[];
}

export type LocaleCode = 'fr' | 'ar';

export type CrowdLevel = 'low' | 'moderate' | 'high';
export type CrowdOverride = CrowdLevel | 'auto';

export type PlanCategory =
  | 'musculation'
  | 'boxe'
  | 'piscine'
  | 'gymnastique'
  | 'pack'
  | 'full';

export interface Plan {
  id: ID;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  category: PlanCategory;
  priceMonthly: number;
  discount3Months: number;
  discount12Months: number;
  familyDiscountPerMember: number;
  indicative: boolean;
  popular: boolean;
  features: LocalizedList;
}

export interface Space {
  id: ID;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  icon: 'dumbbell' | 'waves' | 'flame' | 'activity' | 'coffee' | 'armchair' | 'heart-pulse';
  capacity: number;
  openHours: string;
  active: boolean;
  reservable: boolean;
  equipment: LocalizedList;
}

export interface Slot {
  id: ID;
  spaceId: ID;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
}

export interface Coach {
  id: ID;
  fullName: string;
  gender: 'male' | 'female';
  role: LocalizedText;
  spaceIds: ID[];
  phone: string;
  bio: LocalizedText;
  since: string;
  status: 'active' | 'leave';
}

export type MemberStatus = 'active' | 'expired' | 'paused';

export interface Member {
  id: ID;
  fullName: string;
  gender: 'male' | 'female';
  age: number;
  phone: string;
  email: string;
  planId: ID;
  startDate: string;
  endDate: string;
  status: MemberStatus;
  pricePaid: number;
  durationMonths: number;
  familySize: number;
  notes?: string;
  createdAt: string;
}

export type BookingType = 'slot' | 'external_coach';
export type BookingStatus = 'pending' | 'confirmed' | 'refused';

export interface Booking {
  id: ID;
  code?: string;
  type: BookingType;
  spaceId: ID;
  slotId?: ID;
  coachId?: ID;
  memberId?: ID;
  memberName: string;
  phone: string;
  date: string;
  startTime: string;
  endTime: string;
  durationHours?: number;
  athletes?: number;
  status: BookingStatus;
  price: number;
  createdAt: string;
  notes?: string;
}

export type ProductCategory =
  | 'whey'
  | 'creatine'
  | 'bcaa'
  | 'bar'
  | 'shaker'
  | 'coffee'
  | 'drink'
  | 'supplement';

export interface Product {
  id: ID;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;
  cost: number;
  costPrice: number;
  stock: number;
  alertThreshold: number;
  unit: string;
  active: boolean;
}

export type OrderStatus = 'to_pickup' | 'picked_up' | 'cancelled';

export interface OrderItem {
  productId: ID;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: ID;
  memberId?: ID;
  customerName: string;
  phone: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  paymentMethod: 'cash';
  pickupTime?: string;
  createdAt: string;
  pickedUpAt?: string;
  notes?: string;
}

export type StockMovementType = 'in' | 'out' | 'adjustment';

export interface StockMovement {
  id: ID;
  productId: ID;
  type: StockMovementType;
  quantity: number;
  reason: string;
  createdAt: string;
}

export interface Supplier {
  id: ID;
  name: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  notes?: string;
  createdAt: string;
}

export interface PurchaseLine {
  productId: ID;
  productName: string;
  quantity: number;
  unitCost: number;
}

export type PurchaseStatus = 'ordered' | 'received' | 'cancelled';

export interface Purchase {
  id: ID;
  supplierId: ID;
  supplierName: string;
  lines: PurchaseLine[];
  totalCost: number;
  status: PurchaseStatus;
  orderedAt: string;
  receivedAt?: string;
  notes?: string;
  createdAt: string;
}

export type ExpenseCategory =
  | 'rent'
  | 'utilities'
  | 'pool_maintenance'
  | 'salaries'
  | 'marketing'
  | 'other';

export interface Expense {
  id: ID;
  category: ExpenseCategory;
  amount: number;
  date: string;
  description: string;
  recurring: boolean;
  recurringDay?: number;
  createdAt: string;
}

export interface Receipt {
  id: ID;
  number: string;
  type: 'subscription' | 'shop' | 'external_coach';
  referenceId: ID;
  customerName: string;
  customerPhone: string;
  items: Array<{
    label: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
  total: number;
  paymentMethod: 'cash';
  issuedAt: string;
  issuedBy: string;
  locale: 'fr' | 'ar';
}

export type ChallengePeriod = 'daily' | 'weekly' | 'monthly';

export interface Challenge {
  id: ID;
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  rules: LocalizedList;
  startsAt: string;
  endsAt: string;
  goal: LocalizedText;
  reward: LocalizedText;
  period: ChallengePeriod;
  status: 'upcoming' | 'active' | 'finished';
  winnerEntryId?: ID;
  winnerReward?: LocalizedText;
  closedAt?: string;
}

export interface ChallengeEntry {
  id: ID;
  challengeId: ID;
  memberId?: ID;
  name: string;
  phone?: string;
  score: number;
  joinedAt: string;
}

export type ChatQuestionStatus = 'new' | 'forwarded' | 'handled';

export interface ChatQuestion {
  id: ID;
  question: string;
  locale: LocaleCode;
  status: ChatQuestionStatus;
  createdAt: string;
  memberName?: string;
  phone?: string;
  answer?: string;
  source?: 'contact' | 'chatbot';
}

export interface OpeningHour {
  days: LocalizedText;
  hours: LocalizedText;
}

export interface AppSettings {
  id: 'app-settings';
  whatsapp: string;
  phone: string;
  email: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  address: LocalizedText;
  hours: OpeningHour[];
  currency: 'DT';
  cashOnly: boolean;
  demoMode: boolean;
  singleSessions: Array<{
    id: ID;
    name: LocalizedText;
    price: number;
  }>;
  externalCoachRates: {
    boxePerHour: number;
    gymPerHour: number;
    piscinePerHour: number;
    extraAthlete: number;
  };
  crowdOverrides: Record<ID, CrowdOverride>;
}

export interface DemoData {
  plans: Plan[];
  spaces: Space[];
  coaches: Coach[];
  members: Member[];
  slots: Slot[];
  bookings: Booking[];
  products: Product[];
  orders: Order[];
  stockMovements: StockMovement[];
  challenges: Challenge[];
  challengeEntries: ChallengeEntry[];
  chatQuestions: ChatQuestion[];
  settings: AppSettings;
  suppliers: Supplier[];
  purchases: Purchase[];
  expenses: Expense[];
  receipts: Receipt[];
}

export interface DemoMetrics {
  activeMembers: number;
  totalMembers: number;
  activeCoaches: number;
  spaces: number;
  products: number;
  lowStockProducts: number;
  openOrders: number;
  pendingBookings: number;
  monthlyRevenue: number;
  shopRevenue: number;
  newQuestions: number;
  planDistribution: Array<{planId: ID; name: LocalizedText; count: number; revenue: number}>;
  monthlyProfit: number;
  monthlyExpenses: number;
  monthlyPurchaseCost: number;
  shopMargin: number;
  productMargins: Array<{productId: ID; name: string; margin: number; marginPercent: number}>;
  topProfitableProducts: Array<{productId: ID; name: string; margin: number}>;
  breakevenRevenue: number;
}
