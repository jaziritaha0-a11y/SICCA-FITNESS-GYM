import {DEFAULT_APP_SETTINGS} from '@/lib/data';

export function LocalBusinessJsonLd() {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const settings = DEFAULT_APP_SETTINGS;

  const data = {
    '@context': 'https://schema.org',
    '@type': 'HealthClub',
    name: 'SICCA FITNESS',
    description:
      'Salle de sport premium à Tunis : musculation, boxe, piscine, gymnastique, cardio et café.',
    url: baseUrl,
    logo: `${baseUrl}/brand/sicca-logo.png`,
    image: `${baseUrl}/brand/sicca-logo.png`,
    telephone: settings.phone,
    email: settings.email,
    priceRange: 'DT',
    currenciesAccepted: 'TND',
    paymentAccepted: 'Cash',
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.address.fr,
      addressLocality: 'Tunis',
      addressCountry: 'TN'
    },
    sameAs: [settings.instagram, settings.facebook, settings.tiktok],
    openingHoursSpecification: settings.hours.map((entry) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: entry.days.fr,
      description: entry.hours.fr
    })),
    amenityFeature: [
      'Musculation',
      'Boxe',
      'Piscine',
      'Cardio',
      'Gymnastique',
      'Café',
      'Boutique'
    ].map((name) => ({
      '@type': 'LocationFeatureSpecification',
      name,
      value: true
    }))
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{__html: JSON.stringify(data)}}
    />
  );
}
