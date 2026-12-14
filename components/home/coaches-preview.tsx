'use client';

import {useLocale, useTranslations} from 'next-intl';
import {ArrowRight, BadgeCheck} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {Button} from '@/components/ui/button';
import {Card} from '@/components/ui/card';
import {SectionTitle} from '@/components/ui/section-title';
import {UserAvatar} from '@/components/ui/avatar';
import {Reveal} from '@/components/motion/reveal';
import {useDemoData} from '@/lib/hooks/use-demo-data';

export function CoachesPreview() {
  const t = useTranslations('home.coachesPreview');
  const tCoaches = useTranslations('coachesPage');
  const locale = useLocale();
  const data = useDemoData();
  const coaches = data.coaches.filter((coach) => coach.status === 'active').slice(0, 4);

  return (
    <section className="section-shell">
      <SectionTitle
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        action={
          <Button asChild variant="outline">
            <Link href="/coachs">
              {t('cta')}
              <ArrowRight className="flip-rtl" />
            </Link>
          </Button>
        }
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {coaches.map((coach, index) => {
          const startYear = Number(coach.since.slice(0, 4));
          const years = Math.max(1, 2026 - startYear);
          return (
            <Reveal key={coach.id} delay={index * 0.05}>
              <Card className="group h-full overflow-hidden p-5 transition-all hover:-translate-y-1 hover:border-primary/40">
                <div className="flex items-start justify-between">
                  <UserAvatar size="lg" />
                  <BadgeCheck className="size-5 text-primary" aria-hidden />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold uppercase leading-tight tracking-wide">
                  {coach.fullName}
                </h3>
                <p className="mt-1 text-sm font-medium text-primary">
                  {coach.role[locale === 'ar' ? 'ar' : 'fr']}
                </p>
                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {coach.bio[locale === 'ar' ? 'ar' : 'fr']}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                  <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                    {years} {tCoaches('experience')}
                  </span>
                  <Link
                    href="/coachs"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    {t('profile')}
                  </Link>
                </div>
              </Card>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
