import type {Metadata} from 'next';
import {setRequestLocale} from 'next-intl/server';
import {requireLocale} from '@/i18n/require-locale';
import {DemoPage} from '@/components/demo/demo-page';

export const metadata: Metadata = {
  robots: 'noindex, nofollow'
};

export default async function DemoPageRoute({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: localeParam} = await params;
  const locale = requireLocale(localeParam);
  setRequestLocale(locale);

  return <DemoPage />;
}