import Image from 'next/image';
import {Link} from '@/i18n/navigation';
import {cn} from '@/lib/utils';

export function Brand({
  className,
  compact = false
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href="/"
      aria-label="SICCA FITNESS"
      className={cn('group inline-flex items-center gap-3', className)}
    >
      <span className="relative size-10 shrink-0 overflow-hidden rounded-md border border-primary/30 bg-black shadow-glow-sm">
        <Image
          src="/brand/sicca-mark.png"
          alt=""
          fill
          sizes="40px"
          priority
          className="scale-[1.08] object-cover"
        />
      </span>
      {!compact ? (
        <span className="flex flex-col leading-none">
          <span className="font-display text-xl font-extrabold tracking-[0.16em] text-foreground">
            SICCA
          </span>
          <span className="text-[9px] font-semibold tracking-[0.34em] text-primary">
            FITNESS
          </span>
        </span>
      ) : null}
    </Link>
  );
}
