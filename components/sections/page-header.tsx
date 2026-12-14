import {Badge} from '@/components/ui/badge';

export function PageHeader({
  eyebrow,
  title,
  description,
  aside
}: {
  eyebrow: string;
  title: string;
  description: string;
  aside?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="ambient-grid absolute inset-0 opacity-40" aria-hidden />
      <div
        className="absolute -top-40 end-0 size-[420px] rounded-full bg-primary/15 blur-[130px]"
        aria-hidden
      />
      <div className="container relative flex flex-col gap-8 py-14 sm:py-20 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <Badge variant="outline" className="border-primary/30 text-primary">
            <span className="size-1.5 rounded-full bg-primary shadow-glow-sm" />
            {eyebrow}
          </Badge>
          <h1 className="mt-5 font-display text-4xl font-extrabold uppercase leading-[0.9] tracking-tight sm:text-6xl xl:text-7xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>
        </div>
        {aside ? <div className="shrink-0">{aside}</div> : null}
      </div>
    </section>
  );
}
