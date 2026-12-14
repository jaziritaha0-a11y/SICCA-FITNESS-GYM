import type {Metadata} from 'next';
import {redirect} from 'next/navigation';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {requireLocale} from '@/i18n/require-locale';
import {AdminLogin} from '@/components/admin/admin-login';
import {getAdminSession} from '@/lib/admin/server-session';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: localeParam} = await params;
  const locale = requireLocale(localeParam);
  const t = await getTranslations({locale, namespace: 'adminLogin'});
  return {
    title: `${t('loginTitle')} — SICCA FITNESS`,
    description: t('loginDesc'),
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
  const session = await getAdminSession();
  if (session) {
    redirect(`/${locale}/admin`);
  }

  return <AdminLogin />;
}
