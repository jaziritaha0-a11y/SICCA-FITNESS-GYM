import {useTranslations} from 'next-intl';
import {ArrowRight, MessageCircle} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {Button} from '@/components/ui/button';
import {Reveal} from '@/components/motion/reveal';

export function CtaSection() {
  const t = useTranslations('home.cta');
  const tCommon = useTranslations('common');

  return (
    <section className="container pb-20 sm:pb-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-xl border border-primary/25 bg-surface p-8 shadow-glow-sm sm:p-12">
          <div className="ambient-grid absolute inset-0 opacity-40" aria-hidden />
          <div className="absolute -bottom-24 -end-10 size-72 rounded-full bg-primary/20 blur-[100px]" aria-hidden />
          <div className="relative max-w-2xl">
            <p className="eyebrow">
              <span className="h-px w-8 bg-primary" aria-hidden />
              {t('eyebrow')}
            </p>
            <h2 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-6xl">
              {t('title')}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t('description')}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/formules">
                  {t('primary')}
                  <ArrowRight className="flip-rtl" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/contact">
                  <MessageCircle />
                  {t('secondary')}
                </Link>
              </Button>
            </div>
            <p className="mt-5 text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {tCommon('cashOnly')}
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
