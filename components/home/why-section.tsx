import Image from 'next/image';
import {useTranslations} from 'next-intl';
import {Coffee, ShieldCheck, UserCheck, Users} from 'lucide-react';
import {Reveal} from '@/components/motion/reveal';

export function WhySection() {
  const t = useTranslations('home.why');

  const features = [
    {
      title: t('equipmentTitle'),
      description: t('equipmentDesc'),
      icon: ShieldCheck
    },
    {
      title: t('coachesTitle'),
      description: t('coachesDesc'),
      icon: UserCheck
    },
    {
      title: t('communityTitle'),
      description: t('communityDesc'),
      icon: Users
    },
    {
      title: t('cafeTitle'),
      description: t('cafeDesc'),
      icon: Coffee
    }
  ];

  return (
    <section className="border-y border-border bg-surface/30">
      <div className="container grid gap-10 py-20 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
        <Reveal>
          <div className="relative overflow-hidden rounded-xl border border-border bg-black">
            <div className="ambient-grid absolute inset-0 opacity-60" aria-hidden />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.28),transparent_55%)]" aria-hidden />
            <Image
              src="/brand/sicca-mark.png"
              alt=""
              width={620}
              height={620}
              loading="eager"
              className="relative mx-auto h-auto w-[78%] max-w-md mix-blend-lighten"
            />
            <div className="absolute inset-x-0 bottom-0 border-t border-primary/20 bg-black/60 p-5 backdrop-blur">
              <p className="font-display text-2xl font-extrabold uppercase leading-none tracking-wide">
                {t('quote')}
              </p>
              <p className="mt-2 text-xs uppercase tracking-[0.22em] text-muted-foreground">
                {t('quoteSub')}
              </p>
            </div>
            <div
              className="pointer-events-none absolute -end-10 top-10 size-40 rotate-12 border-y border-primary/30"
              aria-hidden
            />
          </div>
        </Reveal>

        <div>
          <p className="eyebrow">
            <span className="h-px w-8 bg-primary" aria-hidden />
            {t('eyebrow')}
          </p>
          <h2 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-5xl">
            {t('title')}
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {t('description')}
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {features.map((feature, index) => (
              <Reveal key={feature.title} delay={index * 0.05}>
                <div className="group h-full rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/40">
                  <span className="flex size-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <feature.icon className="size-5" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold uppercase tracking-wide">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
