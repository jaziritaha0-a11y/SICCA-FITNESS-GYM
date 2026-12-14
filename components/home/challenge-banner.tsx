'use client';

import {useEffect, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {ArrowRight, Flame, Gift, Target, Timer} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {useDemoData} from '@/lib/hooks/use-demo-data';

function useCountdown(endsAt: string | undefined) {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    if (!endsAt) return;
    const end = new Date(`${endsAt}T23:59:59`).getTime();
    const update = () => setRemaining(Math.max(0, end - Date.now()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [endsAt]);

  const total = Math.floor((remaining ?? 0) / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60
  };
}

export function ChallengeBanner() {
  const t = useTranslations('home.challenge');
  const locale = useLocale();
  const data = useDemoData();
  const challenge = data.challenges.find((item) => item.status === 'active');
  const countdown = useCountdown(challenge?.endsAt);
  const localizedKey = locale === 'ar' ? 'ar' : 'fr';

  if (!challenge) {
    return (
      <section className="container py-10">
        <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
          {t('noChallenge')}
        </div>
      </section>
    );
  }

  const parts = [
    {value: countdown.days, label: t('days')},
    {value: countdown.hours, label: t('hours')},
    {value: countdown.minutes, label: t('minutes')},
    {value: countdown.seconds, label: t('seconds')}
  ];

  return (
    <section className="container py-10 sm:py-14">
      <div className="relative overflow-hidden rounded-xl border border-primary/30 bg-[linear-gradient(110deg,hsl(var(--primary)/0.18),hsl(var(--card))_45%,hsl(var(--card)))] p-6 shadow-glow-sm sm:p-8">
        <div className="ambient-grid absolute inset-0 opacity-40" aria-hidden />
        <div
          className="absolute -end-24 -top-24 size-72 rounded-full bg-primary/20 blur-[90px]"
          aria-hidden
        />

        <div className="relative grid gap-7 lg:grid-cols-[1.15fr_.85fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="solid">
                <Flame className="size-3.5" />
                {t('eyebrow')}
              </Badge>
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                {t('title')}
              </span>
            </div>
            <h2 className="mt-4 font-display text-3xl font-extrabold uppercase leading-none tracking-tight text-foreground sm:text-5xl">
              {challenge.title[localizedKey]}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {challenge.description[localizedKey]}
            </p>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs">
              <span className="inline-flex items-center gap-2 text-muted-foreground">
                <Target className="size-4 text-primary" />
                <span className="font-semibold text-foreground">{t('goal')}:</span>
                {challenge.goal[localizedKey]}
              </span>
              <span className="inline-flex items-center gap-2 text-muted-foreground">
                <Gift className="size-4 text-primary" />
                <span className="font-semibold text-foreground">{t('reward')}:</span>
                {challenge.reward[localizedKey]}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              <Timer className="size-4 text-primary" />
              {t('ends')}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {parts.map((part) => (
                <div
                  key={part.label}
                  className="rounded-md border border-border bg-background/70 px-2 py-3 text-center backdrop-blur"
                >
                  <p className="font-display text-2xl font-extrabold leading-none tabular-nums sm:text-3xl">
                    {String(part.value).padStart(2, '0')}
                  </p>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                    {part.label}
                  </p>
                </div>
              ))}
            </div>
            <Button asChild variant="outline" className="w-full">
              <Link href="/challenges">
                {t('cta')}
                <ArrowRight className="flip-rtl" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
