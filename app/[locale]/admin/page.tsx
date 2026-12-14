import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {requireLocale} from '@/i18n/require-locale';
import {AdminConsole} from '@/components/admin/admin-console';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: localeParam} = await params;
  const locale = requireLocale(localeParam);
  const t = await getTranslations({locale, namespace: 'seo.admin'});
  return {
    title: t('title'),
    description: t('description'),
    robots: {index: false, follow: false}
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

  return <AdminConsole locale={locale} />;
}
