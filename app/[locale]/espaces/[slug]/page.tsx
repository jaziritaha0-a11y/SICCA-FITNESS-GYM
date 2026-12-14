import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {requireLocale} from '@/i18n/require-locale';
import {pageAlternates} from '@/lib/seo';
import {SEED_DATA} from '@/lib/data';
import {SpaceDetailPage} from '@/components/spaces/space-detail-page';

export function generateStaticParams() {
  return SEED_DATA.spaces
    .filter((space) => space.active)
    .map((space) => ({slug: space.slug}));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string; slug: string}>;
}): Promise<Metadata> {
  const {locale: localeParam, slug} = await params;
  const locale = requireLocale(localeParam);
  const space = SEED_DATA.spaces.find((item) => item.slug === slug);
  if (!space) return {};

  const t = await getTranslations({locale, namespace: 'seo.espaces'});
  return {
    title: `${space.name[locale]} — SICCA FITNESS`,
    description: `${space.description[locale]} ${t('description')}`,
    alternates: pageAlternates(locale, `/espaces/${slug}`)
  };
}

export default async function Page({
  params
}: {
  params: Promise<{locale: string; slug: string}>;
}) {
  const {locale: localeParam, slug} = await params;
  const locale = requireLocale(localeParam);
  setRequestLocale(locale);

  return <SpaceDetailPage slug={slug} />;
}
