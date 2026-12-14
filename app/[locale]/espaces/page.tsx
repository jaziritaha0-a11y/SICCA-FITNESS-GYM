import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {requireLocale} from '@/i18n/require-locale';
import {pageAlternates} from '@/lib/seo';
import {SpacesPage} from '@/components/spaces/spaces-page';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: localeParam} = await params;
  const locale = requireLocale(localeParam);
  const t = await getTranslations({locale, namespace: 'seo.espaces'});
  return {
    title: t('title'),
    description: t('description'),
    alternates: pageAlternates(locale, '/espaces')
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

  return <SpacesPage />;
}
