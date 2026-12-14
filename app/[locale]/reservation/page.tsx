import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {requireLocale} from '@/i18n/require-locale';
import {pageAlternates} from '@/lib/seo';
import {BookingPage} from '@/components/booking/booking-page';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: localeParam} = await params;
  const locale = requireLocale(localeParam);
  const t = await getTranslations({locale, namespace: 'seo.booking'});
  return {
    title: t('title'),
    description: t('description'),
    alternates: pageAlternates(locale, '/reservation')
  };
}

export default async function Page({
  params,
  searchParams
}: {
  params: Promise<{locale: string}>;
  searchParams: Promise<{space?: string}>;
}) {
  const {locale: localeParam} = await params;
  const locale = requireLocale(localeParam);
  setRequestLocale(locale);
  const {space} = await searchParams;

  return <BookingPage initialSpace={space} />;
}
