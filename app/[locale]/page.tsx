import {setRequestLocale} from 'next-intl/server';
import {requireLocale} from '@/i18n/require-locale';
import {Hero} from '@/components/home/hero';
import {LiveStats} from '@/components/home/live-stats';
import {ChallengeBanner} from '@/components/home/challenge-banner';
import {Marquee} from '@/components/home/marquee';
import {SpacesShowcase} from '@/components/home/spaces-showcase';
import {WhySection} from '@/components/home/why-section';
import {FeaturedPlans} from '@/components/home/featured-plans';
import {CoachesPreview} from '@/components/home/coaches-preview';
import {ShopPreview} from '@/components/home/shop-preview';
import {Testimonials} from '@/components/home/testimonials';
import {CtaSection} from '@/components/home/cta-section';
import {LocalBusinessJsonLd} from '@/components/seo/local-business-jsonld';

export default async function HomePage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: localeParam} = await params;
  const locale = requireLocale(localeParam);
  setRequestLocale(locale);

  return (
    <>
      <LocalBusinessJsonLd />
      <Hero />
      <LiveStats />
      <ChallengeBanner />
      <Marquee />
      <SpacesShowcase />
      <WhySection />
      <FeaturedPlans />
      <CoachesPreview />
      <ShopPreview />
      <Testimonials />
      <CtaSection />
    </>
  );
}
