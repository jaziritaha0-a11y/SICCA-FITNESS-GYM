import type {AppSettings} from './types';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  id: 'app-settings',
  whatsapp: '+216 00 000 000',
  phone: '+216 71 000 000',
  email: 'contact@siccafitness.tn',
  instagram: 'https://instagram.com/siccafitness',
  facebook: 'https://facebook.com/siccafitness',
  tiktok: 'https://tiktok.com/@siccafitness',
  address: {
    fr: 'Adresse à confirmer — Tunis, Tunisie',
    ar: 'العنوان يُحدَّد لاحقًا — تونس'
  },
  hours: [
    {
      days: {fr: 'Lundi — Vendredi', ar: 'الاثنين — الجمعة'},
      hours: {fr: '06:00 — 23:00', ar: '06:00 — 23:00'}
    },
    {
      days: {fr: 'Samedi', ar: 'السبت'},
      hours: {fr: '08:00 — 22:00', ar: '08:00 — 22:00'}
    },
    {
      days: {fr: 'Dimanche', ar: 'الأحد'},
      hours: {fr: '08:00 — 14:00', ar: '08:00 — 14:00'}
    }
  ],
  currency: 'DT',
  cashOnly: true,
  demoMode: true,
  singleSessions: [
    {id: 'session-musculation', name: {fr: 'Séance musculation', ar: 'حصة كمال أجسام'}, price: 15},
    {id: 'session-piscine', name: {fr: 'Séance piscine', ar: 'حصة سباحة'}, price: 25},
    {id: 'session-boxe', name: {fr: 'Séance boxe', ar: 'حصة ملاكمة'}, price: 20}
  ],
  externalCoachRates: {
    boxePerHour: 30,
    gymPerHour: 30,
    piscinePerHour: 40,
    extraAthlete: 10
  },
  crowdOverrides: {
    'space-cardio': 'auto',
    'space-musculation': 'auto',
    'space-boxe': 'auto',
    'space-piscine': 'auto',
    'space-gymnastique': 'auto',
    'space-attente': 'auto',
    'space-boutique': 'auto'
  }
};
