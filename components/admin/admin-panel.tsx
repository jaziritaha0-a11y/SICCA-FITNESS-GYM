import {Inbox} from 'lucide-react';
import {cn} from '@/lib/utils';

export function AdminPanel({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-border/80 bg-[#121214] shadow-panel',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function PanelHeader({
  title,
  subtitle,
  action
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 px-4 py-3.5 sm:px-5">
      <div className="min-w-0">
        <h2 className="font-display text-lg font-bold uppercase tracking-wide">
          {title}
        </h2>
        {subtitle ? (
          <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function AdminEmpty({label}: {label: string}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
      <span className="flex size-10 items-center justify-center rounded-full border border-border bg-surface text-muted-foreground">
        <Inbox className="size-4" />
      </span>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

export function AdminProgress({
  value,
  tone = 'primary'
}: {
  value: number;
  tone?: 'primary' | 'warning' | 'success';
}) {
  const color =
    tone === 'warning'
      ? 'bg-warning'
      : tone === 'success'
        ? 'bg-success'
        : 'bg-primary';
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
      <div
        className={cn('h-full rounded-full transition-all duration-700', color)}
        style={{width: `${Math.min(100, Math.max(0, value))}%`}}
      />
    </div>
  );
}
