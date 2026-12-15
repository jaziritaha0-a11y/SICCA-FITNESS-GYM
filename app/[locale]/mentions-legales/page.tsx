import type {Metadata} from 'next';
import {setRequestLocale} from 'next-intl/server';
import {requireLocale} from '@/i18n/require-locale';
import {getTranslations} from 'next-intl/server';
import {pageAlternates} from '@/lib/seo';
import {MentionsLegalesPage} from '@/components/legal/mentions-legales-page';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: localeParam} = await params;
  const locale = requireLocale(localeParam);
  const t = await getTranslations({locale, namespace: 'legal.mentionsLegales'});
  return {
    title: t('title'),
    description: t('description'),
    alternates: pageAlternates(locale, '/mentions-legales'),
    robots: 'index, follow'
  };
}

export default async function MentionsLegalesPageRoute({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: localeParam} = await params;
  const locale = requireLocale(localeParam);
  setRequestLocale(locale);

  return <MentionsLegalesPage />;
}