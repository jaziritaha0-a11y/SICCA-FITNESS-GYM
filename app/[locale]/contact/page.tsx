import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {requireLocale} from '@/i18n/require-locale';
import {pageAlternates} from '@/lib/seo';
import {ContactPage} from '@/components/contact/contact-page';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: localeParam} = await params;
  const locale = requireLocale(localeParam);
  const t = await getTranslations({locale, namespace: 'seo.contact'});
  return {
    title: t('title'),
    description: t('description'),
    alternates: pageAlternates(locale, '/contact')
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

  return <ContactPage />;
}
