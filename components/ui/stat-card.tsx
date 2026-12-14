import type {ReactNode} from 'react';
import {cn} from '@/lib/utils';
import {Skeleton} from '@/components/ui/skeleton';

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
  loading?: boolean;
  className?: string;
  accent?: boolean;
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  loading = false,
  className,
  accent = false
}: StatCardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg border border-border bg-card p-5',
        accent && 'border-primary/30 shadow-glow-sm',
        className
      )}
    >
      <div
        className="pointer-events-none absolute -end-6 -top-8 size-24 rounded-full bg-primary/10 blur-2xl"
        aria-hidden
      />
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {label}
          </p>
          {loading ? (
            <Skeleton className="h-9 w-20" />
          ) : (
            <p className="font-display text-4xl font-extrabold leading-none tracking-tight text-foreground">
              {value}
            </p>
          )}
          {hint ? (
            <p className="text-xs text-muted-foreground">{hint}</p>
          ) : null}
        </div>
        {icon ? (
          <span className="flex size-11 shrink-0 items-center justify-center rounded-md border border-primary/25 bg-primary/10 text-primary [&_svg]:size-5">
            {icon}
          </span>
        ) : null}
      </div>
    </div>
  );
}
