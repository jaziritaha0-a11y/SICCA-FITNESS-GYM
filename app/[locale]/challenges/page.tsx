import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {requireLocale} from '@/i18n/require-locale';
import {pageAlternates} from '@/lib/seo';
import {ChallengesPage} from '@/components/challenges/challenges-page';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: localeParam} = await params;
  const locale = requireLocale(localeParam);
  const t = await getTranslations({locale, namespace: 'seo.challenges'});
  return {
    title: t('title'),
    description: t('description'),
    alternates: pageAlternates(locale, '/challenges')
  };
}

export default async function Page({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: localeParam} = await params;
  const locale = requireLocale(localeParam);
  setRequestLocale(locale);

  return <ChallengesPage />;
}
