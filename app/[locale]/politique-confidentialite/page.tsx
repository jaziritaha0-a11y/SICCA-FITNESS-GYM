import type {Metadata} from 'next';
import {setRequestLocale} from 'next-intl/server';
import {requireLocale} from '@/i18n/require-locale';
import {getTranslations} from 'next-intl/server';
import {pageAlternates} from '@/lib/seo';
import {PolitiqueConfidentialitePage} from '@/components/legal/politique-confidentialite-page';

const legalMessages = {
  fr: () => import('@/messages/fr.json').then(m => m.default.legal.privacyPolicy),
  ar: () => import('@/messages/ar.json').then(m => m.default.legal.privacyPolicy)
};

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: localeParam} = await params;
  const locale = requireLocale(localeParam);
  const t = await getTranslations({locale, namespace: 'legal.privacyPolicy'});
  return {
    title: t('title'),
    description: t('description'),
    alternates: pageAlternates(locale, '/politique-confidentialite'),
    robots: 'index, follow'
  };
}

export default async function PolitiqueConfidentialitePageRoute({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: localeParam} = await params;
  const locale = requireLocale(localeParam);
  setRequestLocale(locale);

  const messages = await legalMessages[locale]();

  return (
    <PolitiqueConfidentialitePage
      dataCollectedList={messages.dataCollectedList}
      purposesList={messages.purposesList}
      retentionList={messages.retentionList}
    />
  );
}