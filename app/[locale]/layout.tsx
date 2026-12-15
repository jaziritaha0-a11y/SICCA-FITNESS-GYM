import type {Metadata, Viewport} from 'next';
import {notFound} from 'next/navigation';
import {hasLocale, NextIntlClientProvider} from 'next-intl';
import {getMessages, getTranslations, setRequestLocale} from 'next-intl/server';
import {Barlow_Condensed, Cairo, Inter} from 'next/font/google';
import {routing} from '@/i18n/routing';
import {SiteChrome} from '@/components/layout/site-chrome';
import {AppProviders} from '@/components/providers/app-providers';
import '../globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
  preload: true
});

const barlow = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800', '900'],
  variable: '--font-display',
  display: 'swap',
  preload: true
});

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  variable: '--font-arabic',
  display: 'swap',
  preload: true
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export const viewport: Viewport = {
  themeColor: '#0A0A0B',
  width: 'device-width',
  initialScale: 1
};

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }
  const t = await getTranslations({locale, namespace: 'meta'});

  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
    ),
    title: t('title'),
    description: t('description'),
    icons: {
      icon: '/brand/sicca-mark.png',
      apple: '/brand/sicca-mark.png'
    },
    openGraph: {
      title: t('title'),
      description: t('description'),
      images: ['/brand/sicca-logo.png'],
      locale: locale === 'ar' ? 'ar_TN' : 'fr_TN',
      type: 'website'
    },
    other: {
      'font-display': 'swap'
    }
  };
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const t = await getTranslations('common');
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${inter.variable} ${barlow.variable} ${cairo.variable}`}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#dc2626" />
        <link rel="apple-touch-icon" href="/brand/sicca-mark.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/brand/sicca-mark.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/brand/sicca-mark.png" />
      </head>
      <body>
        <NextIntlClientProvider messages={messages}>
          <AppProviders>
            <SiteChrome skipLabel={t('skipToContent')}>{children}</SiteChrome>
          </AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
