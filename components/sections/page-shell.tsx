import Image from 'next/image';
import {ArrowLeft, Construction} from 'lucide-react';
import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';

interface PageShellProps {
  eyebrow: string;
  title: string;
  description: string;
}

export async function PageShell({eyebrow, title, description}: PageShellProps) {
  const t = await getTranslations('common');

  return (
    <section className="relative overflow-hidden">
      <div className="ambient-grid absolute inset-0 opacity-40" aria-hidden />
      <div
        className="absolute -top-40 end-0 size-[420px] rounded-full bg-primary/15 blur-[130px]"
        aria-hidden
      />
      <div className="container relative grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
        <div className="max-w-2xl">
          <Badge variant="default">
            <Construction className="size-3.5" />
            {t('soon')}
          </Badge>
          <p className="eyebrow mt-6">
            <span className="h-px w-8 bg-primary" aria-hidden />
            {eyebrow}
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[0.92] tracking-tight sm:text-6xl xl:text-7xl">
            {title}
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/">
                <ArrowLeft className="flip-rtl" />
                {t('backHome')}
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/contact">{t('join')}</Link>
            </Button>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div className="relative overflow-hidden rounded-xl border border-border bg-black p-6 shadow-panel">
            <div className="ambient-grid absolute inset-0 opacity-50" aria-hidden />
            <Image
              src="/brand/sicca-mark.png"
              alt=""
              width={620}
              height={620}
              loading="eager"
              className="relative mx-auto h-auto w-56 mix-blend-lighten"
            />
            <div className="relative mt-2 border-t border-primary/20 pt-4 text-center">
              <p className="font-display text-lg font-bold uppercase tracking-[0.2em]">
                SICCA
              </p>
              <p className="text-[10px] uppercase tracking-[0.35em] text-primary">
                FITNESS
              </p>
            </div>
          </div>
          <div className="red-glow-line absolute -bottom-4 inset-x-8" aria-hidden />
        </div>
      </div>
    </section>
  );
}
