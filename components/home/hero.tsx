import Image from 'next/image';
import {useTranslations} from 'next-intl';
import {ArrowRight, CalendarCheck, Clock3, ShieldCheck} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';

export function Hero() {
  const t = useTranslations('home.hero');
  const tCommon = useTranslations('common');

  const meta = [
    {
      icon: Clock3,
      value: t('metaHours'),
      label: t('metaHoursLabel')
    },
    {
      icon: CalendarCheck,
      value: t('metaSpaces'),
      label: t('metaSpacesLabel')
    },
    {
      icon: ShieldCheck,
      value: t('metaCash'),
      label: t('metaCashLabel')
    }
  ];

  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="ambient-grid absolute inset-0 opacity-50" aria-hidden />
      <div
        className="absolute -top-52 start-1/3 size-[560px] rounded-full bg-primary/20 blur-[150px]"
        aria-hidden
      />
      <div
        className="absolute -bottom-40 end-0 size-[360px] rounded-full bg-primary/10 blur-[120px]"
        aria-hidden
      />

      <div className="container relative grid items-center gap-14 py-16 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:py-24">
        <div className="max-w-2xl animate-fade-up">
          <Badge variant="outline" className="border-primary/30 text-primary">
            <span className="size-1.5 rounded-full bg-primary shadow-glow-sm" />
            {t('eyebrow')}
          </Badge>

          <h1 className="mt-6 font-display text-[3.4rem] font-extrabold uppercase leading-[0.88] tracking-tight sm:text-7xl xl:text-[5.6rem]">
            <span className="block text-foreground">{t('titleLead')}</span>
            <span className="block text-gradient-red">{t('titleAccent')}</span>
          </h1>

          <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {t('description')}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/formules">
                {t('primaryCta')}
                <ArrowRight className="flip-rtl" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/reservation">{t('secondaryCta')}</Link>
            </Button>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-success" />
              {t('badge')}
            </span>
            <span className="hidden h-3 w-px bg-border sm:block" />
            <span>{tCommon('cashOnly')}</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <div
            className="absolute -inset-6 rounded-full border border-primary/15 bg-primary/5 blur-2xl"
            aria-hidden
          />
          <div className="relative overflow-hidden rounded-xl border border-primary/25 bg-black shadow-glow-lg">
            <div className="absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-primary/80 to-transparent" />
            <Image
              src="/brand/sicca-logo.png"
              alt="SICCA FITNESS"
              width={1200}
              height={600}
              priority
              className="h-auto w-full mix-blend-lighten"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,hsl(var(--primary)/0.22),transparent_60%)]"
              aria-hidden
            />
          </div>

          <div className="glass-panel absolute -bottom-5 start-5 hidden rounded-lg px-4 py-3 sm:block">
            <p className="font-display text-2xl font-bold leading-none">7</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              {t('metaSpacesLabel')}
            </p>
          </div>

          <div className="glass-panel absolute -end-3 top-6 hidden items-center gap-3 rounded-lg px-4 py-3 sm:flex">
            <span className="flex size-9 items-center justify-center rounded-md bg-primary/15 text-primary">
              <ShieldCheck className="size-4" />
            </span>
            <div>
              <p className="text-xs font-semibold">{t('metaCash')}</p>
              <p className="text-[10px] text-muted-foreground">
                {t('metaCashLabel')}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-border/70 bg-background/50">
        <div className="container grid divide-y divide-border/60 sm:grid-cols-3 sm:divide-x sm:divide-y-0 rtl:sm:divide-x-reverse">
          {meta.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-4 py-5 sm:justify-center sm:px-6"
            >
              <item.icon className="size-5 text-primary" />
              <div>
                <p className="font-display text-xl font-bold leading-none tracking-wide">
                  {item.value}
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                  {item.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
