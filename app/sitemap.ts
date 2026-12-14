import type {MetadataRoute} from 'next';
import {SEED_DATA} from '@/lib/data';

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

const staticPaths = [
  '',
  '/formules',
  '/espaces',
  '/reservation',
  '/boutique',
  '/challenges',
  '/coachs',
  '/contact'
];

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...staticPaths,
    ...SEED_DATA.spaces
      .filter((space) => space.active)
      .map((space) => `/espaces/${space.slug}`)
  ];

  return paths.flatMap((path) => {
    const languages = {
      fr: `${baseUrl}/fr${path}`,
      ar: `${baseUrl}/ar${path}`
    };

    return ['fr', 'ar'].map((locale) => ({
      url: `${baseUrl}/${locale}${path}`,
      lastModified: new Date(),
      changeFrequency: path === '' ? ('weekly' as const) : ('monthly' as const),
      priority: path === '' ? 1 : path.startsWith('/espaces/') ? 0.6 : 0.8,
      alternates: {languages}
    }));
  });
}
