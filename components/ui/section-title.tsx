import type {ReactNode} from 'react';
import {cn} from '@/lib/utils';

interface SectionTitleProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  align?: 'start' | 'center';
  className?: string;
  titleClassName?: string;
}

export function SectionTitle({
  eyebrow,
  title,
  description,
  action,
  align = 'start',
  className,
  titleClassName
}: SectionTitleProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-6 md:flex-row md:items-end md:justify-between',
        align === 'center' &&
          'items-center text-center md:flex-col md:items-center md:text-center',
        className
      )}
    >
      <div className={cn('max-w-2xl space-y-3', align === 'center' && 'mx-auto')}>
        {eyebrow ? (
          <p className="eyebrow">
            <span className="h-px w-8 bg-primary" aria-hidden />
            {eyebrow}
          </p>
        ) : null}
        <h2
          className={cn(
            'font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-5xl',
            titleClassName
          )}
        >
          {title}
        </h2>
        {description ? (
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
