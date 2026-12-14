export type ChatIntent =
  | 'pricing'
  | 'hours'
  | 'spaces'
  | 'signup'
  | 'piscine'
  | 'boxe'
  | 'external'
  | 'shop'
  | 'challenges'
  | 'coaches'
  | 'forward'
  | 'unknown';

const FORWARD = [
  'programme',
  'nutrition',
  'blessure',
  'perte de poids',
  'perdre du poids',
  'brule graisse',
  'regime',
  'alimentation',
  'برنامج',
  'تغذية',
  'اصابة',
  'خسارة الوزن',
  'انقاص الوزن',
  'نظام غذائي',
  'حمية'
];

const RULES: Array<{intent: ChatIntent; keywords: string[]}> = [
  {
    intent: 'external',
    keywords: ['coach externe', 'coach prive', 'coach avec', 'مدرب خارجي', 'مدرب خاص', 'مدرب مع']
  },
  {
    intent: 'piscine',
    keywords: ['piscine', 'bassin', 'nage', 'سباحة', 'مسبح', 'سبح']
  },
  {
    intent: 'boxe',
    keywords: ['boxe', 'crossfit', 'ring', 'ملاكمة', 'كروسفت', 'حلبة']
  },
  {
    intent: 'pricing',
    keywords: [
      'tarif',
      'prix',
      'combien',
      'abonnement',
      'formule',
      'سعر',
      'أسعار',
      'اسعار',
      'اشتراك',
      'عرض',
      'كم'
    ]
  },
  {
    intent: 'hours',
    keywords: ['horaire', 'heure', 'ouvert', 'ferme', 'توقيت', 'ساعات', 'مفتوح', 'مغلق', 'متى']
  },
  {
    intent: 'signup',
    keywords: ['inscription', 'inscrire', 'rejoindre', 'adherer', 'تسجيل', 'انضم', 'اشترك']
  },
  {
    intent: 'shop',
    keywords: ['boutique', 'produit', 'whey', 'proteine', 'creatine', 'bcaa', 'cafe', 'متجر', 'منتج', 'واي', 'بروتين', 'كرياتين', 'قهوة']
  },
  {
    intent: 'challenges',
    keywords: ['challenge', 'defi', 'concours', 'تحدي', 'تحديات', 'مسابقة']
  },
  {
    intent: 'coaches',
    keywords: ['coach', 'entraineur', 'مدرب', 'مدربون']
  },
  {
    intent: 'spaces',
    keywords: ['espace', 'salle', 'musculation', 'cardio', 'gymnastique', 'قاعة', 'قاعات', 'مساحة', 'كمال', 'كارديو', 'جمباز']
  }
];

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function detectIntent(question: string): ChatIntent {
  const text = normalize(question);
  if (FORWARD.some((keyword) => text.includes(normalize(keyword)))) {
    return 'forward';
  }
  for (const rule of RULES) {
    if (rule.keywords.some((keyword) => text.includes(normalize(keyword)))) {
      return rule.intent;
    }
  }
  return 'unknown';
}
