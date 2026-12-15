import type {
  Booking,
  Challenge,
  ChallengeEntry,
  ChatQuestion,
  DemoData,
  Expense,
  Member,
  Order,
  Product,
  Purchase,
  Receipt,
  Slot,
  StockMovement,
  Supplier
} from './types';
import {DEFAULT_APP_SETTINGS} from './default-settings';
import {coaches, plans, spaces} from './seed-catalog';

const DAY = 86_400_000;
export const DEMO_TODAY_ISO = '2026-12-15';
export const DEMO_NOW_ISO = '2026-12-15T18:00:00.000Z';
const TODAY = new Date(`${DEMO_TODAY_ISO}T12:00:00.000Z`);

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(0x51cca2026);
const pick = <T,>(list: readonly T[]): T => list[Math.floor(rand() * list.length)];
const int = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
const pad = (value: number, size = 3) => String(value).padStart(size, '0');
const dateOnly = (date: Date) => date.toISOString().slice(0, 10);
const addDays = (date: Date, days: number) => new Date(date.getTime() + days * DAY);
const seedCode = (prefix: string, value: number) => `${prefix}-${pad(value, 4)}`;
const moment = (daysAgo: number, hour = 10) => {
  const date = addDays(TODAY, -daysAgo);
  date.setUTCHours(hour, int(0, 59), 0, 0);
  return date.toISOString();
};
const slugify = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');

const maleNames = ['Ahmed', 'Mohamed', 'Youssef', 'Mehdi', 'Amine', 'Karim', 'Yassine', 'Aziz', 'Skander', 'Nizar', 'Seif', 'Bilel', 'Rami', 'Sami', 'Anis', 'Oussama', 'Hamza', 'Adam', 'Rayen', 'Khalil'];
const femaleNames = ['Ines', 'Salma', 'Nour', 'Rania', 'Amira', 'Sarra', 'Yasmine', 'Mariem', 'Fatma', 'Dhouha', 'Chaima', 'Rim', 'Eya', 'Malek', 'Lina', 'Asma', 'Nesrine', 'Ons', 'Wafa', 'Sirine'];
const lastNames = ['Ben Salah', 'Trabelsi', 'Gharbi', 'Jaziri', 'Bouazizi', 'Chaabane', 'Mansour', 'Ben Romdhane', 'Khelifi', 'Ayed', 'Mejri', 'Abidi', 'Jelassi', 'Kacem', 'Ben Amor', 'Hammami', 'Guesmi', 'Zouari', 'Dridi', 'Ferchichi', 'Saidi', 'Karoui', 'Bouhlel', 'Louati', 'Haddad', 'Turki', 'Ben Youssef', 'Riahi'];
const planAllocations: Record<string, number> = {'plan-musculation': 90, 'plan-boxe': 55, 'plan-piscine': 35, 'plan-gymnastique': 25, 'plan-muscu-boxe': 45, 'plan-muscu-piscine': 40, 'plan-full': 30};
const networks = ['20', '21', '22', '23', '25', '26', '27', '28', '29', '50', '51', '52', '53', '54', '55', '56', '57', '58', '59', '90', '91', '92', '93', '94', '95', '96', '97', '98', '99'];

const members: Member[] = [];
let memberCount = 0;
for (const plan of plans) {
  for (let i = 0; i < planAllocations[plan.id]; i += 1) {
    memberCount += 1;
    const gender = rand() > 0.48 ? 'male' : 'female';
    const firstName = gender === 'male' ? pick(maleNames) : pick(femaleNames);
    const lastName = pick(lastNames);
    const start = addDays(TODAY, -int(1, 179));
    const durationMonths = pick([1, 3, 12]);
    let end = addDays(start, durationMonths * 30);
    if (end < TODAY) end = addDays(TODAY, int(5, 100));
    const discount = durationMonths === 12 ? plan.discount12Months : durationMonths === 3 ? plan.discount3Months : 0;
    const familySize = rand() < 0.18 ? int(2, 4) : 1;
    const familyCut = (familySize - 1) * plan.familyDiscountPerMember;
    members.push({
      id: `mem-${pad(memberCount)}`,
      fullName: `${firstName} ${lastName}`,
      gender,
      age: int(17, 45),
      phone: `+216 ${pick(networks)} ${int(100, 999)} ${int(100, 999)}`,
      email: `${slugify(firstName)}.${slugify(lastName)}${memberCount}@example.tn`,
      planId: plan.id,
      startDate: dateOnly(start),
      endDate: dateOnly(end),
      status: 'active',
      pricePaid: Math.max(20, Math.round(plan.priceMonthly * durationMonths * (1 - discount) - familyCut)),
      durationMonths,
      familySize,
      notes: familySize > 1 ? 'Tarif famille' : undefined,
      createdAt: moment(int(0, 179), 9)
    });
  }
}

const productSeed: Array<[string, string, Product['category'], number, number, number, number, number, string]> = [
  ['Whey Gold Standard 2kg', 'Optimum Nutrition', 'whey', 189, 150, 140, 14, 5, 'pot'],
  ['Impact Whey 1kg', 'MyProtein', 'whey', 119, 90, 85, 8, 4, 'sachet'],
  ['Whey Isolate 2kg', 'Nutrimuscle', 'whey', 209, 165, 160, 3, 5, 'pot'],
  ['Créatine Creapure 500g', 'Creapure', 'creatine', 89, 65, 60, 22, 6, 'pot'],
  ['Créatine Micronized 300g', 'BSN', 'creatine', 69, 50, 45, 4, 5, 'pot'],
  ['BCAA 2:1:1 400g', 'Scitec', 'bcaa', 99, 72, 68, 12, 4, 'pot'],
  ['BCAA Zero 30 doses', 'Scitec', 'bcaa', 79, 58, 55, 2, 4, 'boîte'],
  ['Barre protéinée Cookies', 'Barebells', 'bar', 30, 20, 18, 40, 12, 'pièce'],
  ['Barre Snickers Protein', 'Mars', 'bar', 12, 8, 7, 55, 15, 'pièce'],
  ['Shaker SICCA 700ml', 'SICCA', 'shaker', 25, 10, 8, 30, 10, 'pièce'],
  ['Smartshake Slim', 'Smartshake', 'shaker', 35, 18, 15, 6, 8, 'pièce'],
  ['Café espresso', 'SICCA Café', 'coffee', 4, 1, 1, 120, 40, 'tasse'],
  ['Café protéiné', 'SICCA Café', 'coffee', 12, 5, 4, 25, 10, 'tasse'],
  ['Boisson énergétique', 'Powerade', 'drink', 8, 4, 3, 48, 15, 'bouteille'],
  ['Eau minérale 1.5L', 'Safia', 'drink', 2, 1, 1, 80, 24, 'bouteille'],
  ['Jus d’orange frais', 'SICCA Café', 'drink', 6, 2, 2, 36, 12, 'verre'],
  ['Omega 3', 'MyProtein', 'supplement', 59, 40, 35, 9, 5, 'boîte'],
  ['Vitamine C 1000mg', 'NHCO', 'supplement', 39, 25, 22, 7, 6, 'boîte']
];

const products: Product[] = productSeed.map(([name, brand, category, price, cost, costPrice, stock, alertThreshold, unit], index) => ({
  id: `prod-${pad(index + 1, 2)}`,
  name,
  brand,
  category,
  price,
  cost,
  costPrice,
  stock,
  alertThreshold,
  unit,
  active: true
}));

const slotSpaces = [
  {spaceId: 'space-piscine', slug: 'piscine', from: 8, to: 20, capacity: 12},
  {spaceId: 'space-gymnastique', slug: 'gymnastique', from: 9, to: 19, capacity: 10}
] as const;
const slotDates = Array.from({length: 14}, (_, index) =>
  dateOnly(addDays(TODAY, index))
);
const slots: Slot[] = [];
for (const entry of slotSpaces) {
  for (const date of slotDates) {
    for (let hour = entry.from; hour <= entry.to; hour += 1) {
      slots.push({
        id: `slot-${entry.slug}-${date}-${String(hour).padStart(2, '0')}`,
        spaceId: entry.spaceId,
        date,
        startTime: `${String(hour).padStart(2, '0')}:00`,
        endTime: `${String(hour + 1).padStart(2, '0')}:00`,
        capacity: entry.capacity
      });
    }
  }
}

const orders: Order[] = [];
const stockMovements: StockMovement[] = [];
for (let i = 1; i <= 60; i += 1) {
  const member = pick(members);
  const chosen = new Set<Product>();
  const target = int(1, 3);
  while (chosen.size < target) chosen.add(pick(products));
  const items = [...chosen].map((product) => ({productId: product.id, name: product.name, quantity: int(1, 2), unitPrice: product.price}));
  const total = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const dice = rand();
  const status = dice < 0.45 ? 'picked_up' : dice < 0.86 ? 'to_pickup' : 'cancelled';
  const createdAt = moment(int(0, 44), int(9, 20));
  const order: Order = {
    id: `ord-${pad(i)}`,
    memberId: member.id,
    customerName: member.fullName,
    phone: member.phone,
    items,
    total,
    status,
    paymentMethod: 'cash',
    createdAt,
    pickedUpAt: status === 'picked_up' ? moment(int(0, 2), 12) : undefined,
    notes: status === 'cancelled' ? 'Client injoignable' : undefined
  };
  orders.push(order);
  if (status === 'picked_up') {
    for (const item of items) {
      stockMovements.push({id: `mov-${pad(stockMovements.length + 1)}`, productId: item.productId, type: 'out', quantity: item.quantity, reason: `Vente ${order.id}`, createdAt});
    }
  }
}
for (const [index, product] of products.entries()) {
  stockMovements.unshift({id: `mov-${pad(1000 + index)}`, productId: product.id, type: 'in', quantity: int(20, 60), reason: 'Réassort initial', createdAt: moment(int(30, 60), 8)});
}

const timeSlots = ['07:00', '09:00', '11:00', '14:00', '16:00', '18:00', '20:00'];
const bookings: Booking[] = [];
for (let i = 1; i <= 40; i += 1) {
  const space = pick(spaces);
  const coach = pick(coaches.filter((item) => item.spaceIds.includes(space.id)));
  const member = pick(members);
  const external = rand() < 0.16;
  const statusDice = rand();
  const status = statusDice < 0.32 ? 'pending' : statusDice < 0.88 ? 'confirmed' : 'refused';
  const startTime = pick(timeSlots);
  const date = dateOnly(addDays(TODAY, int(-20, 20)));
  const matchingSlot = slots.find(
    (slot) => slot.spaceId === space.id && slot.date === date && slot.startTime === startTime
  );
  const price = external ? (space.slug === 'piscine' ? 40 : 30) : space.slug === 'piscine' ? 15 : 10;
  bookings.push({
    id: `book-${pad(i)}`,
    code: seedCode('SIC-B', i),
    type: external ? 'external_coach' : 'slot',
    spaceId: space.id,
    slotId: matchingSlot?.id,
    coachId: coach?.id,
    memberId: member.id,
    memberName: external ? `Athlète de ${coach?.fullName ?? 'coach externe'}` : member.fullName,
    phone: member.phone,
    date,
    startTime,
    endTime: `${String(Number(startTime.slice(0, 2)) + 1).padStart(2, '0')}:00`,
    durationHours: 1,
    athletes: external ? 1 : undefined,
    status,
    price,
    createdAt: moment(int(0, 15), 10),
    notes: external ? 'Coach externe avec son athlète' : undefined
  });
}

const fullSlots = [
  {spaceId: 'space-piscine', date: slotDates[1], startTime: '18:00', count: 12},
  {spaceId: 'space-gymnastique', date: slotDates[2], startTime: '18:00', count: 10}
];
let filledBookingCount = bookings.length;
for (const front of fullSlots) {
  const space = spaces.find((item) => item.id === front.spaceId);
  const slot = slots.find(
    (item) =>
      item.spaceId === front.spaceId &&
      item.date === front.date &&
      item.startTime === front.startTime
  );
  if (!space || !slot) continue;
  for (let i = 0; i < front.count; i += 1) {
    const member = pick(members);
    filledBookingCount += 1;
    bookings.push({
      id: `book-${pad(filledBookingCount)}`,
      code: seedCode('SIC-B', filledBookingCount),
      type: 'slot',
      spaceId: space.id,
      slotId: slot.id,
      memberId: member.id,
      memberName: member.fullName,
      phone: member.phone,
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      durationHours: 1,
      status: 'confirmed',
      price: 0,
      createdAt: moment(int(1, 8), 9),
      notes: 'Réservation de démonstration'
    });
  }
}

const challenges: Challenge[] = [
  {
    id: 'chal-004',
    slug: 'defi-100-burpees',
    title: {fr: 'Défi 100 burpees', ar: 'تحدي 100 بيربي'},
    description: {
      fr: '100 burpees dans la journée, fractionnés comme tu veux. Chaque série compte.',
      ar: '100 بيربي في اليوم، موزعة كما تشاء. كل مجموعة تُحتسب.'
    },
    rules: {
      fr: ['100 burpees maximum en 24 h', 'Séries libres, repos autorisé', 'Filme ou fais valider ta dernière série à l’accueil'],
      ar: ['100 بيربي كحد أقصى في 24 ساعة', 'مجموعات حرة مع راحة مسموحة', 'صوّر أو أكّد مجموعتك الأخيرة في الاستقبال']
    },
    startsAt: '2026-12-15',
    endsAt: '2026-12-15',
    goal: {fr: '100 burpees', ar: '100 بيربي'},
    reward: {fr: 'Café protéiné offert', ar: 'قهوة بروتينية مجانية'},
    period: 'daily',
    status: 'active'
  },
  {
    id: 'chal-002',
    slug: 'marathon-rameur',
    title: {fr: 'Marathon rameur', ar: 'ماراثون التجديف'},
    description: {
      fr: 'Le plus de mètres cumulés sur rameur en une semaine.',
      ar: 'أكبر عدد أمتار على جهاز التجديف في أسبوع.'
    },
    rules: {
      fr: ['Cumule un maximum de mètres sur rameur', 'Séances libres sur 7 jours', 'Distance vérifiée par un coach'],
      ar: ['اجمع أكبر عدد من الأمتار على جهاز التجديف', 'حصص حرة خلال 7 أيام', 'يتم التحقق من المسافة من قبل مدرب']
    },
    startsAt: '2026-12-14',
    endsAt: '2026-12-20',
    goal: {fr: '10 000 m', ar: '10 000 م'},
    reward: {fr: 'Pack boutique', ar: 'حزمة من المتجر'},
    period: 'weekly',
    status: 'active'
  },
  {
    id: 'chal-001',
    slug: 'transformation-30',
    title: {fr: 'Transformation 30 jours', ar: 'تحول 30 يومًا'},
    description: {
      fr: '20 séances en 30 jours. Suivi hebdomadaire et bilan final.',
      ar: '20 حصة في 30 يومًا. متابعة أسبوعية وتقييم نهائي.'
    },
    rules: {
      fr: ['20 séances minimum sur 30 jours', 'Tous les espaces comptent', 'Bilan final avec un coach'],
      ar: ['20 حصة على الأقل خلال 30 يومًا', 'كل القاعات تُحتسب', 'تقييم نهائي مع مدرب']
    },
    startsAt: '2026-12-01',
    endsAt: '2026-12-31',
    goal: {fr: '20 séances', ar: '20 حصة'},
    reward: {fr: '3 mois offerts', ar: '3 أشهر مجانية'},
    period: 'monthly',
    status: 'active'
  },
  {
    id: 'chal-003',
    slug: 'defi-piscine',
    title: {fr: 'Défi piscine', ar: 'تحدي المسبح'},
    description: {
      fr: '50 longueurs par semaine, seul ou en équipe.',
      ar: '50 طولًا في الأسبوع، فرديًا أو جماعيًا.'
    },
    rules: {
      fr: ['50 longueurs sur la semaine', 'Seul ou en équipe', 'Carnet validé par le coach piscine'],
      ar: ['50 طولًا خلال الأسبوع', 'فرديًا أو جماعيًا', 'دفتر يُؤكده مدرب السباحة']
    },
    startsAt: '2026-11-01',
    endsAt: '2026-11-30',
    goal: {fr: '50 longueurs', ar: '50 طولًا'},
    reward: {fr: '1 mois piscine offert', ar: 'شهر سباحة مجانًا'},
    period: 'weekly',
    status: 'finished'
  }
];
const challengeEntries: ChallengeEntry[] = [];
for (const challenge of challenges) {
  for (let i = 1; i <= 12; i += 1) {
    const member = pick(members);
    challengeEntries.push({id: `entry-${pad(challengeEntries.length + 1)}`, challengeId: challenge.id, memberId: member.id, name: member.fullName, phone: member.phone, score: int(10, 100), joinedAt: moment(int(3, 30), 18)});
  }
}
const finishedWinner = challengeEntries
  .filter((entry) => entry.challengeId === 'chal-003')
  .sort((a, b) => b.score - a.score)[0];
const finishedChallenge = challenges.find((challenge) => challenge.id === 'chal-003');
if (finishedWinner && finishedChallenge) {
  finishedChallenge.winnerEntryId = finishedWinner.id;
  finishedChallenge.winnerReward = finishedChallenge.reward;
  finishedChallenge.closedAt = '2026-11-30T20:00:00.000Z';
}

const questionSeed: Array<[string, 'fr' | 'ar']> = [
  ['Quels sont les horaires de la piscine ?', 'fr'], ['هل المسبح مفتوح يوم الأحد؟', 'ar'], ['Combien coûte la formule Full Access ?', 'fr'], ['هل الدفع نقدًا فقط؟', 'ar'], ['Y a-t-il un coach pour débutants ?', 'fr'], ['كيف أحجز حصة مع مدرب؟', 'ar'], ['La salle est-elle ouverte le soir ?', 'fr'], ['هل يوجد بروتين للبيع؟', 'ar'], ['Puis-je venir avec un ami ?', 'fr'], ['هل يمكنني تجربة حصة واحدة؟', 'ar'], ['Quel est l’âge minimum ?', 'fr'], ['ما هي أسعار الاشتراك الشهري؟', 'ar'], ['Proposez-vous un tarif famille ?', 'fr'], ['هل توجد خزانة للأمانات؟', 'ar'], ['Le parking est-il disponible ?', 'fr'], ['كيف أصل إلى الصالة؟', 'ar'], ['Avez-vous des cours de boxe le matin ?', 'fr'], ['هل يمكنني إلغاء الحجز؟', 'ar'], ['Les vestiaires sont-ils mixtes ?', 'fr'], ['ما هي طرق التواصل معكم؟', 'ar'], ['Y a-t-il des challenges en cours ?', 'fr'], ['هل تنظمون مسابقات؟', 'ar'], ['Puis-je payer en carte bancaire ?', 'fr'], ['هل يوجد مقهى داخل الصالة؟', 'ar'], ['Merci pour votre accueil !', 'fr']
];
const chatQuestions: ChatQuestion[] = questionSeed.map(([question, locale], index) => {
  const dice = rand();
  const status = dice < 0.4 ? 'new' : dice < 0.72 ? 'forwarded' : 'handled';
  const member = pick(members);
  return {
    id: `chat-${pad(index + 1)}`,
    question,
    locale,
    status,
    createdAt: moment(int(0, 20), int(8, 21)),
    memberName: rand() < 0.6 ? member.fullName : undefined,
    answer: status === 'handled' ? 'Réponse envoyée sur WhatsApp.' : undefined,
    source: 'contact'
  };
});

const suppliers: Supplier[] = [
  {
    id: 'sup-001',
    name: 'NutriTunisia',
    contactName: 'Mohamed Ben Ali',
    phone: '+216 20 123 456',
    email: 'contact@nutritunisia.tn',
    address: 'Zone Industrielle, Tunis',
    notes: 'Fournisseur principal protéines et compléments',
    createdAt: '2026-01-15T09:00:00.000Z'
  },
  {
    id: 'sup-002',
    name: 'FitEquipment Pro',
    contactName: 'Samira Trabelsi',
    phone: '+216 21 234 567',
    email: 'samira@fitequip.tn',
    address: 'Berges du Lac, Tunis',
    notes: 'Matériel fitness, shakers, accessoires',
    createdAt: '2026-02-10T10:00:00.000Z'
  },
  {
    id: 'sup-003',
    name: 'Café SICCA Distribution',
    contactName: 'Karim Gharbi',
    phone: '+216 22 345 678',
    email: 'karim@cafesicca.tn',
    address: 'La Marsa, Tunis',
    notes: 'Café en grains, boissons, eau minérale',
    createdAt: '2026-03-05T08:30:00.000Z'
  },
  {
    id: 'sup-004',
    name: 'SportWear Tunisia',
    contactName: 'Leila Mansour',
    phone: '+216 23 456 789',
    email: 'leila@sportwear.tn',
    address: 'Centre Ville, Tunis',
    notes: 'Barres protéinées, snacks healthy',
    createdAt: '2026-04-20T11:00:00.000Z'
  }
];

const purchases: Purchase[] = [
  {
    id: 'pur-001',
    supplierId: 'sup-001',
    supplierName: 'NutriTunisia',
    lines: [
      {productId: 'prod-01', productName: 'Whey Gold Standard 2kg', quantity: 20, unitCost: 140},
      {productId: 'prod-02', productName: 'Impact Whey 1kg', quantity: 15, unitCost: 85},
      {productId: 'prod-03', productName: 'Whey Isolate 2kg', quantity: 10, unitCost: 160}
    ],
    totalCost: 20 * 140 + 15 * 85 + 10 * 160,
    status: 'received',
    orderedAt: '2026-11-15T09:00:00.000Z',
    receivedAt: '2026-11-18T14:30:00.000Z',
    notes: 'Réception complète, stock mis à jour',
    createdAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'pur-002',
    supplierId: 'sup-003',
    supplierName: 'Café SICCA Distribution',
    lines: [
      {productId: 'prod-12', productName: 'Café espresso', quantity: 200, unitCost: 1},
      {productId: 'prod-13', productName: 'Café protéiné', quantity: 50, unitCost: 4},
      {productId: 'prod-14', productName: 'Boisson énergétique', quantity: 100, unitCost: 3},
      {productId: 'prod-15', productName: 'Eau minérale 1.5L', quantity: 150, unitCost: 1},
      {productId: 'prod-16', productName: 'Jus d’orange frais', quantity: 80, unitCost: 2}
    ],
    totalCost: 200 * 1 + 50 * 4 + 100 * 3 + 150 * 1 + 80 * 2,
    status: 'received',
    orderedAt: '2026-11-20T10:00:00.000Z',
    receivedAt: '2026-11-21T11:00:00.000Z',
    notes: 'Livraison café et boissons',
    createdAt: '2026-11-20T10:00:00.000Z'
  },
  {
    id: 'pur-003',
    supplierId: 'sup-004',
    supplierName: 'SportWear Tunisia',
    lines: [
      {productId: 'prod-08', productName: 'Barre protéinée Cookies', quantity: 60, unitCost: 18},
      {productId: 'prod-09', productName: 'Barre Snickers Protein', quantity: 80, unitCost: 7}
    ],
    totalCost: 60 * 18 + 80 * 7,
    status: 'received',
    orderedAt: '2026-11-25T09:00:00.000Z',
    receivedAt: '2026-11-26T15:00:00.000Z',
    notes: 'Réassort barres protéinées',
    createdAt: '2026-11-25T09:00:00.000Z'
  },
  {
    id: 'pur-004',
    supplierId: 'sup-002',
    supplierName: 'FitEquipment Pro',
    lines: [
      {productId: 'prod-10', productName: 'Shaker SICCA 700ml', quantity: 30, unitCost: 8},
      {productId: 'prod-11', productName: 'Smartshake Slim', quantity: 15, unitCost: 15}
    ],
    totalCost: 30 * 8 + 15 * 15,
    status: 'ordered',
    orderedAt: '2026-12-10T10:00:00.000Z',
    notes: 'Commande en attente de livraison',
    createdAt: '2026-12-10T10:00:00.000Z'
  },
  {
    id: 'pur-005',
    supplierId: 'sup-001',
    supplierName: 'NutriTunisia',
    lines: [
      {productId: 'prod-04', productName: 'Créatine Creapure 500g', quantity: 25, unitCost: 60},
      {productId: 'prod-05', productName: 'Créatine Micronized 300g', quantity: 15, unitCost: 45},
      {productId: 'prod-06', productName: 'BCAA 2:1:1 400g', quantity: 20, unitCost: 68},
      {productId: 'prod-07', productName: 'BCAA Zero 30 doses', quantity: 10, unitCost: 55},
      {productId: 'prod-17', productName: 'Omega 3', quantity: 12, unitCost: 35},
      {productId: 'prod-18', productName: 'Vitamine C 1000mg', quantity: 10, unitCost: 22}
    ],
    totalCost: 25 * 60 + 15 * 45 + 20 * 68 + 10 * 55 + 12 * 35 + 10 * 22,
    status: 'received',
    orderedAt: '2026-12-01T09:00:00.000Z',
    receivedAt: '2026-12-03T12:00:00.000Z',
    notes: 'Réassort créatine, BCAA, compléments',
    createdAt: '2026-12-01T09:00:00.000Z'
  }
];

const expenses: Expense[] = [
  {id: 'exp-001', category: 'rent', amount: 8500, date: '2026-12-01', description: 'Loyer décembre 2026', recurring: true, recurringDay: 1, createdAt: '2026-12-01T08:00:00.000Z'},
  {id: 'exp-002', category: 'utilities', amount: 1200, date: '2026-12-05', description: 'Électricité et eau - Novembre', recurring: true, recurringDay: 5, createdAt: '2026-12-05T09:00:00.000Z'},
  {id: 'exp-003', category: 'pool_maintenance', amount: 800, date: '2026-12-10', description: 'Traitement piscine mensuel', recurring: true, recurringDay: 10, createdAt: '2026-12-10T10:00:00.000Z'},
  {id: 'exp-004', category: 'salaries', amount: 15000, date: '2026-12-01', description: 'Salaires et charges - Décembre', recurring: true, recurringDay: 1, createdAt: '2026-12-01T08:00:00.000Z'},
  {id: 'exp-005', category: 'marketing', amount: 2500, date: '2026-12-12', description: 'Publicité Facebook/Instagram', recurring: false, createdAt: '2026-12-12T14:00:00.000Z'},
  {id: 'exp-006', category: 'other', amount: 450, date: '2026-12-08', description: 'Fournitures bureau et nettoyage', recurring: false, createdAt: '2026-12-08T11:00:00.000Z'},
  {id: 'exp-007', category: 'rent', amount: 8500, date: '2026-11-01', description: 'Loyer novembre 2026', recurring: true, recurringDay: 1, createdAt: '2026-11-01T08:00:00.000Z'},
  {id: 'exp-008', category: 'utilities', amount: 1150, date: '2026-11-05', description: 'Électricité et eau - Octobre', recurring: true, recurringDay: 5, createdAt: '2026-11-05T09:00:00.000Z'},
  {id: 'exp-009', category: 'pool_maintenance', amount: 800, date: '2026-11-10', description: 'Traitement piscine mensuel', recurring: true, recurringDay: 10, createdAt: '2026-11-10T10:00:00.000Z'},
  {id: 'exp-010', category: 'salaries', amount: 15000, date: '2026-11-01', description: 'Salaires et charges - Novembre', recurring: true, recurringDay: 1, createdAt: '2026-11-01T08:00:00.000Z'},
  {id: 'exp-011', category: 'marketing', amount: 1800, date: '2026-11-15', description: 'Flyers et affichage local', recurring: false, createdAt: '2026-11-15T14:00:00.000Z'},
  {id: 'exp-012', category: 'other', amount: 320, date: '2026-11-08', description: 'Réparation petit matériel', recurring: false, createdAt: '2026-11-08T11:00:00.000Z'},
  {id: 'exp-013', category: 'rent', amount: 8500, date: '2026-10-01', description: 'Loyer octobre 2026', recurring: true, recurringDay: 1, createdAt: '2026-10-01T08:00:00.000Z'},
  {id: 'exp-014', category: 'utilities', amount: 1100, date: '2026-10-05', description: 'Électricité et eau - Septembre', recurring: true, recurringDay: 5, createdAt: '2026-10-05T09:00:00.000Z'},
  {id: 'exp-015', category: 'pool_maintenance', amount: 800, date: '2026-10-10', description: 'Traitement piscine mensuel', recurring: true, recurringDay: 10, createdAt: '2026-10-10T10:00:00.000Z'},
  {id: 'exp-016', category: 'salaries', amount: 15000, date: '2026-10-01', description: 'Salaires et charges - Octobre', recurring: true, recurringDay: 1, createdAt: '2026-10-01T08:00:00.000Z'},
  {id: 'exp-017', category: 'marketing', amount: 2200, date: '2026-10-12', description: 'Campagne rentrée sportive', recurring: false, createdAt: '2026-10-12T14:00:00.000Z'},
  {id: 'exp-018', category: 'other', amount: 280, date: '2026-10-08', description: 'Fournitures diverses', recurring: false, createdAt: '2026-10-08T11:00:00.000Z'}
];

const receipts: Receipt[] = [
  {
    id: 'rec-001',
    number: 'REC-2026-0001',
    type: 'subscription',
    referenceId: 'mem-001',
    customerName: 'Ahmed Ben Salah',
    customerPhone: '+216 20 123 456',
    items: [
      {label: 'Abonnement Musculation - 1 mois', quantity: 1, unitPrice: 70, total: 70}
    ],
    total: 70,
    paymentMethod: 'cash',
    issuedAt: '2026-12-01T10:00:00.000Z',
    issuedBy: 'Admin SICCA',
    locale: 'fr'
  },
  {
    id: 'rec-002',
    number: 'REC-2026-0002',
    type: 'shop',
    referenceId: 'ord-001',
    customerName: 'Ines Trabelsi',
    customerPhone: '+216 21 234 567',
    items: [
      {label: 'Whey Gold Standard 2kg', quantity: 1, unitPrice: 189, total: 189},
      {label: 'Shaker SICCA 700ml', quantity: 1, unitPrice: 25, total: 25}
    ],
    total: 214,
    paymentMethod: 'cash',
    issuedAt: '2026-12-05T14:30:00.000Z',
    issuedBy: 'Admin SICCA',
    locale: 'fr'
  },
  {
    id: 'rec-003',
    number: 'REC-2026-0003',
    type: 'external_coach',
    referenceId: 'book-001',
    customerName: 'Coach Externe - Karim',
    customerPhone: '+216 22 345 678',
    items: [
      {label: 'Séance Boxe - 1h (2 athlètes)', quantity: 1, unitPrice: 40, total: 40}
    ],
    total: 40,
    paymentMethod: 'cash',
    issuedAt: '2026-12-10T18:00:00.000Z',
    issuedBy: 'Admin SICCA',
    locale: 'fr'
  },
  {
    id: 'rec-004',
    number: 'REC-2026-0004',
    type: 'subscription',
    referenceId: 'mem-002',
    customerName: 'Salma Gharbi',
    customerPhone: '+216 23 456 789',
    items: [
      {label: 'Abonnement Piscine - 3 mois', quantity: 1, unitPrice: 324, total: 324}
    ],
    total: 324,
    paymentMethod: 'cash',
    issuedAt: '2026-12-12T09:00:00.000Z',
    issuedBy: 'Admin SICCA',
    locale: 'ar'
  },
  {
    id: 'rec-005',
    number: 'REC-2026-0005',
    type: 'shop',
    referenceId: 'ord-002',
    customerName: 'Mohamed Jaziri',
    customerPhone: '+216 24 567 890',
    items: [
      {label: 'Créatine Creapure 500g', quantity: 1, unitPrice: 89, total: 89},
      {label: 'BCAA 2:1:1 400g', quantity: 1, unitPrice: 99, total: 99},
      {label: 'Barre protéinée Cookies', quantity: 2, unitPrice: 30, total: 60}
    ],
    total: 248,
    paymentMethod: 'cash',
    issuedAt: '2026-12-14T16:00:00.000Z',
    issuedBy: 'Admin SICCA',
    locale: 'fr'
  }
];

export const SEED_DATA: DemoData = {
  plans,
  spaces,
  coaches,
  members,
  slots,
  bookings,
  products,
  orders,
  stockMovements,
  challenges,
  challengeEntries,
  chatQuestions,
  settings: DEFAULT_APP_SETTINGS,
  suppliers,
  purchases,
  expenses,
  receipts
};

export const SEED_COUNTS = {
  members: members.length,
  spaces: spaces.length,
  coaches: coaches.length,
  products: products.length,
  slots: slots.length,
  orders: orders.length,
  bookings: bookings.length,
  challenges: challenges.length,
  chatQuestions: chatQuestions.length,
  suppliers: suppliers.length,
  purchases: purchases.length,
  expenses: expenses.length,
  receipts: receipts.length
} as const;
