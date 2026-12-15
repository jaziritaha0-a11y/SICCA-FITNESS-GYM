'use client';

import {useTranslations, useLocale} from 'next-intl';
import {ArrowRight, ExternalLink, CheckCircle2} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Card, CardContent, CardHeader, CardTitle, CardDescription} from '@/components/ui/card';
import {Link} from '@/i18n/navigation';
import {cn} from '@/lib/utils';

interface DemoStepProps {
  step: {
    key: string;
    title: string;
    description: string;
    href: string;
  };
  index: number;
  isLast: boolean;
  onResetDemo: () => void;
}

export function DemoStep({step, index, isLast, onResetDemo}: DemoStepProps) {
  const t = useTranslations('demo');
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const homeTitle = t('steps.home.title');

  return (
    <Card className={cn('overflow-hidden transition-all duration-300 hover:shadow-glow-md', isLast && 'border-primary/30')}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary font-display text-xl font-bold',
              isRtl ? 'rtl:rotate-180' : ''
            )}>
              {index + 1}
            </span>
            <div>
              <CardTitle className="text-lg">{step.title}</CardTitle>
              <CardDescription className="mt-1 text-sm">{step.description}</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              asChild
              size="sm"
              variant="outline"
              className="hidden sm:inline-flex gap-1"
            >
              <Link href={step.href}>
                {homeTitle}
                <ExternalLink className="size-3.5 flip-rtl" />
              </Link>
            </Button>
            <Button
              asChild
              size="sm"
              className="gap-1"
            >
              <Link href={step.href}>
                {homeTitle === step.title ? homeTitle : 'Ouvrir'}
                <ArrowRight className="size-3.5 flip-rtl" />
              </Link>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {isLast && (
          <div className="border-t border-border pt-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <CheckCircle2 className="size-5 text-success shrink-0" />
                <span>{t('footer')}</span>
              </div>
              <Button
                variant="destructive"
                size="sm"
                onClick={onResetDemo}
                className="gap-2"
              >
                <ArrowRight className="size-3.5 flip-rtl" />
                {t('cta.reset')}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}