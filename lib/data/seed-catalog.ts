import type {Coach, Plan, Space} from './types';

export const plans: Plan[] = [
  {
    id: 'plan-musculation',
    slug: 'musculation',
    name: {fr: 'Musculation', ar: 'كمال الأجسام'},
    description: {
      fr: 'Accès complet au plateau de musculation et aux poids libres.',
      ar: 'ولوج كامل إلى قاعة كمال الأجسام والأوزان الحرة.'
    },
    category: 'musculation',
    priceMonthly: 70,
    discount3Months: 0.1,
    discount12Months: 0.2,
    familyDiscountPerMember: 10,
    indicative: false,
    popular: true,
    features: {
      fr: [
        'Accès illimité au plateau de musculation',
        'Poids libres, machines guidées et zone force',
        'Vestiaires et douches',
        'Programme d’initiation offert'
      ],
      ar: [
        'ولوج غير محدود إلى قاعة كمال الأجسام',
        'أوزان حرة وأجهزة موجهة ومنطقة قوة',
        'غرف تغيير ومراوش',
        'برنامج تمهيدي مجاني'
      ]
    }
  },
  {
    id: 'plan-boxe',
    slug: 'boxe',
    name: {fr: 'Boxe & Crossfit', ar: 'الملاكمة والكروسفت'},
    description: {
      fr: 'Ring, sacs de frappe et entraînements fonctionnels encadrés.',
      ar: 'حلبة وأكياس ملاكمة وتمارين وظيفية بإشراف.'
    },
    category: 'boxe',
    priceMonthly: 60,
    discount3Months: 0.1,
    discount12Months: 0.2,
    familyDiscountPerMember: 10,
    indicative: false,
    popular: false,
    features: {
      fr: [
        'Cours de boxe et crossfit encadrés',
        'Ring, sacs de frappe et matériel fonctionnel',
        'Toutes les séances collectives',
        'Vestiaires et douches'
      ],
      ar: [
        'حصص ملاكمة وكروسفت بإشراف',
        'حلبة وأكياس ملاكمة وتجهيزات وظيفية',
        'كل الحصص الجماعية',
        'غرف تغيير ومراوش'
      ]
    }
  },
  {
    id: 'plan-piscine',
    slug: 'piscine',
    name: {fr: 'Piscine', ar: 'السباحة'},
    description: {
      fr: 'Accès au bassin, créneaux libres et coaching aquatique.',
      ar: 'ولوج إلى المسبح وحصص حرة وتدريب مائي.'
    },
    category: 'piscine',
    priceMonthly: 120,
    discount3Months: 0.1,
    discount12Months: 0.2,
    familyDiscountPerMember: 10,
    indicative: false,
    popular: false,
    features: {
      fr: [
        'Accès au bassin et créneaux libres',
        'Coaching aquatique inclus',
        'Vestiaires et douches',
        'Matériel de flottaison disponible'
      ],
      ar: [
        'ولوج إلى المسبح والحصص الحرة',
        'تدريب مائي مشمول',
        'غرف تغيير ومراوش',
        'تجهيزات طفو متوفرة'
      ]
    }
  },
  {
    id: 'plan-gymnastique',
    slug: 'gymnastique',
    name: {fr: 'Gymnastique', ar: 'الجمباز'},
    description: {
      fr: 'Mobilité, gainage et renforcement en petit groupe.',
      ar: 'مرونة وتقوية وتمارين في مجموعات صغيرة.'
    },
    category: 'gymnastique',
    priceMonthly: 50,
    discount3Months: 0.1,
    discount12Months: 0.2,
    familyDiscountPerMember: 10,
    indicative: true,
    popular: false,
    features: {
      fr: [
        'Séances de mobilité et gainage',
        'Petits groupes encadrés',
        'Matériel de renforcement',
        'Vestiaires et douches'
      ],
      ar: [
        'حصص مرونة وتقوية',
        'مجموعات صغيرة بإشراف',
        'تجهيزات تقوية',
        'غرف تغيير ومراوش'
      ]
    }
  },
  {
    id: 'plan-muscu-boxe',
    slug: 'musculation-boxe',
    name: {fr: 'Musculation + Boxe', ar: 'كمال الأجسام + الملاكمة'},
    description: {
      fr: 'Le pack force et cardio pour un physique complet.',
      ar: 'حزمة القوة والكارديو لجسم متكامل.'
    },
    category: 'pack',
    priceMonthly: 110,
    discount3Months: 0.1,
    discount12Months: 0.2,
    familyDiscountPerMember: 10,
    indicative: true,
    popular: false,
    features: {
      fr: [
        'Accès musculation illimité',
        'Toutes les séances de boxe & crossfit',
        'Zone force et ring',
        'Vestiaires et douches'
      ],
      ar: [
        'ولوج غير محدود لكمال الأجسام',
        'كل حصص الملاكمة والكروسفت',
        'منطقة قوة وحلبة',
        'غرف تغيير ومراوش'
      ]
    }
  },
  {
    id: 'plan-muscu-piscine',
    slug: 'musculation-piscine',
    name: {fr: 'Musculation + Piscine', ar: 'كمال الأجسام + السباحة'},
    description: {
      fr: 'La combinaison préférée : force le matin, bassin le soir.',
      ar: 'المزيج المفضل: قوة صباحًا وسباحة مساءً.'
    },
    category: 'pack',
    priceMonthly: 160,
    discount3Months: 0.1,
    discount12Months: 0.2,
    familyDiscountPerMember: 10,
    indicative: false,
    popular: true,
    features: {
      fr: [
        'Accès musculation illimité',
        'Accès piscine et créneaux libres',
        'Coaching aquatique inclus',
        'Vestiaires et douches',
        'Le meilleur des deux univers'
      ],
      ar: [
        'ولوج غير محدود لكمال الأجسام',
        'ولوج إلى المسبح والحصص الحرة',
        'تدريب مائي مشمول',
        'غرف تغيير ومراوش',
        'أفضل ما في العالمين'
      ]
    }
  },
  {
    id: 'plan-full',
    slug: 'full-access',
    name: {fr: 'Full Access', ar: 'الولوج الكامل'},
    description: {
      fr: 'Tous les espaces, sans limite. L’expérience SICCA complète.',
      ar: 'كل القاعات دون حدود. تجربة سيكا الكاملة.'
    },
    category: 'full',
    priceMonthly: 220,
    discount3Months: 0.1,
    discount12Months: 0.2,
    familyDiscountPerMember: 10,
    indicative: true,
    popular: false,
    features: {
      fr: [
        'Accès à tous les espaces',
        'Musculation, boxe, piscine, gymnastique',
        'Coaching et suivi personnalisé',
        'Café & boutique',
        'Accès prioritaire aux challenges'
      ],
      ar: [
        'ولوج إلى كل القاعات',
        'كمال الأجسام، الملاكمة، السباحة، الجمباز',
        'تدريب ومتابعة شخصية',
        'المقهى والمتجر',
        'أولوية في التحديات'
      ]
    }
  }
];

export const spaces: Space[] = [
  {
    id: 'space-musculation',
    slug: 'musculation',
    name: {fr: 'Musculation', ar: 'كمال الأجسام'},
    description: {fr: 'Machines guidées, poids libres et zone force.', ar: 'أجهزة موجهة وأوزان حرة ومنطقة قوة.'},
    icon: 'dumbbell',
    capacity: 60,
    openHours: '06:00 — 23:00',
    active: true,
    reservable: true,
    equipment: {
      fr: ['Machines guidées', 'Poids libres & haltères', 'Racks et bancs', 'Zone force', 'Miroirs & éclairage scénique'],
      ar: ['أجهزة موجهة', 'أوزان حرة ودمبل', 'رفوف ومقاعد', 'منطقة قوة', 'مرايا وإضاءة مسرحية']
    }
  },
  {
    id: 'space-cardio',
    slug: 'cardio',
    name: {fr: 'Cardio', ar: 'الكارديو'},
    description: {fr: 'Tapis, rameurs, vélos et zone HIIT.', ar: 'مشايات وتجديف ودراجات ومنطقة HIIT.'},
    icon: 'heart-pulse',
    capacity: 30,
    openHours: '06:00 — 23:00',
    active: true,
    reservable: true,
    equipment: {
      fr: ['Tapis de course', 'Rameurs', 'Vélos', 'Zone HIIT', 'Suivi cardiaque'],
      ar: ['مشايات', 'أجهزة تجديف', 'دراجات', 'منطقة HIIT', 'متابعة نبضات القلب']
    }
  },
  {
    id: 'space-boxe',
    slug: 'boxe',
    name: {fr: 'Boxe & Renforcement', ar: 'الملاكمة والتقوية'},
    description: {fr: 'Ring, sacs et crossfit fonctionnel.', ar: 'حلبة وأكياس وكروسفت وظيفي.'},
    icon: 'flame',
    capacity: 25,
    openHours: '08:00 — 22:00',
    active: true,
    reservable: true,
    equipment: {
      fr: ['Ring de boxe', 'Sacs de frappe', 'Kettlebells', 'Cordes à sauter', 'Espace crossfit'],
      ar: ['حلبة ملاكمة', 'أكياس ملاكمة', 'أثقال كيتل', 'حبال قفز', 'مساحة كروسفت']
    }
  },
  {
    id: 'space-piscine',
    slug: 'piscine',
    name: {fr: 'Piscine', ar: 'المسبح'},
    description: {fr: 'Bassin entretenu, créneaux libres et coaching.', ar: 'مسبح معتنى به وحصص حرة وتدريب.'},
    icon: 'waves',
    capacity: 35,
    openHours: '08:00 — 21:00',
    active: true,
    reservable: true,
    equipment: {
      fr: ['Bassin entretenu', 'Lignes d’eau', 'Matériel de flottaison', 'Douches', 'Coaching aquatique'],
      ar: ['مسبح معتنى به', 'خطوط سباحة', 'تجهيزات طفو', 'مراوش', 'تدريب مائي']
    }
  },
  {
    id: 'space-gymnastique',
    slug: 'gymnastique',
    name: {fr: 'Gymnastique', ar: 'الجمباز'},
    description: {fr: 'Mobilité, gainage et renforcement doux.', ar: 'مرونة وتقوية وتمارين لطيفة.'},
    icon: 'activity',
    capacity: 20,
    openHours: '09:00 — 20:00',
    active: true,
    reservable: true,
    equipment: {
      fr: ['Tapis de sol', 'Barres parallèles', 'Ballons & élastiques', 'Miroirs', 'Petit matériel'],
      ar: ['حصائر أرضية', 'متوازيان', 'كرات وأشرطة', 'مرايا', 'أدوات صغيرة']
    }
  },
  {
    id: 'space-attente',
    slug: 'attente',
    name: {fr: 'Salle d’attente', ar: 'قاعة الانتظار'},
    description: {fr: 'Un espace calme pour souffler.', ar: 'مساحة هادئة للاستراحة.'},
    icon: 'armchair',
    capacity: 15,
    openHours: '06:00 — 23:00',
    active: true,
    reservable: false,
    equipment: {
      fr: ['Assises confortables', 'Wi-Fi', 'Distributeur d’eau', 'Vue sur le plateau'],
      ar: ['مقاعد مريحة', 'واي فاي', 'موزع مياه', 'إطلالة على القاعة']
    }
  },
  {
    id: 'space-boutique',
    slug: 'boutique-cafe',
    name: {fr: 'Boutique & Café', ar: 'المتجر والمقهى'},
    description: {fr: 'Protéines, compléments et café frais.', ar: 'بروتينات ومكملات وقهوة طازجة.'},
    icon: 'coffee',
    capacity: 20,
    openHours: '07:00 — 22:00',
    active: true,
    reservable: false,
    equipment: {
      fr: ['Comptoir café', 'Vitrine compléments', 'Shakers & accessoires', 'Paiement cash', 'Retrait sur place'],
      ar: ['بار قهوة', 'واجهة مكملات', 'شاكرات وملحقات', 'دفع نقدي', 'استلام في المكان']
    }
  }
];

export const coaches: Coach[] = [
  {id: 'coach-001', fullName: 'Yassine Ben Salah', gender: 'male', role: {fr: 'Coach musculation', ar: 'مدرب كمال أجسام'}, spaceIds: ['space-musculation'], phone: '+216 20 145 870', bio: {fr: '10 ans d’expérience en force et hypertrophie.', ar: '10 سنوات خبرة في القوة وبناء العضلات.'}, since: '2016-03-01', status: 'active'},
  {id: 'coach-002', fullName: 'Ines Ben Romdhane', gender: 'female', role: {fr: 'Coach piscine', ar: 'مدربة سباحة'}, spaceIds: ['space-piscine'], phone: '+216 22 318 440', bio: {fr: 'Ancienne nageuse nationale, spécialiste technique.', ar: 'سبّاحة وطنية سابقة ومتخصصة في التقنية.'}, since: '2019-09-15', status: 'active'},
  {id: 'coach-003', fullName: 'Mehdi Gharbi', gender: 'male', role: {fr: 'Coach boxe', ar: 'مدرب ملاكمة'}, spaceIds: ['space-boxe', 'space-cardio'], phone: '+216 25 907 112', bio: {fr: 'Boxe anglaise et conditionnement physique.', ar: 'ملاكمة إنجليزية وإعداد بدني.'}, since: '2018-01-10', status: 'active'},
  {id: 'coach-004', fullName: 'Salma Mansour', gender: 'female', role: {fr: 'Coach gymnastique', ar: 'مدربة جمباز'}, spaceIds: ['space-gymnastique'], phone: '+216 28 664 301', bio: {fr: 'Mobilité, posture et renforcement postural.', ar: 'مرونة ووضعية وتقوية عضلية.'}, since: '2020-06-01', status: 'active'},
  {id: 'coach-005', fullName: 'Karim Jaziri', gender: 'male', role: {fr: 'Coach force & crossfit', ar: 'مدرب قوة وكروسفت'}, spaceIds: ['space-boxe', 'space-musculation'], phone: '+216 21 550 983', bio: {fr: 'Préparation physique et mouvements olympiques.', ar: 'إعداد بدني وحركات أولمبية.'}, since: '2017-11-20', status: 'active'},
  {id: 'coach-006', fullName: 'Nour Bouazizi', gender: 'female', role: {fr: 'Coach cardio & HIIT', ar: 'مدربة كارديو وHIIT'}, spaceIds: ['space-cardio'], phone: '+216 27 240 766', bio: {fr: 'Programmes brûle-graisse et endurance.', ar: 'برامج حرق الدهون والتحمل.'}, since: '2021-02-08', status: 'active'},
  {id: 'coach-007', fullName: 'Rania Chaabane', gender: 'female', role: {fr: 'Coach piscine & mobilité', ar: 'مدربة سباحة ومرونة'}, spaceIds: ['space-piscine', 'space-gymnastique'], phone: '+216 29 873 154', bio: {fr: 'Aquagym et récupération active.', ar: 'أيروبيك مائي واستشفاء نشط.'}, since: '2022-05-12', status: 'active'},
  {id: 'coach-008', fullName: 'Amine Trabelsi', gender: 'male', role: {fr: 'Coach full access', ar: 'مدرب ولوج كامل'}, spaceIds: ['space-musculation', 'space-cardio', 'space-boxe'], phone: '+216 23 401 688', bio: {fr: 'Accompagnement global et suivi nutritionnel.', ar: 'مرافقة شاملة ومتابعة غذائية.'}, since: '2019-04-03', status: 'active'}
];
