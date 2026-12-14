'use client';

import {LockKeyhole} from 'lucide-react';
import {useTranslations} from 'next-intl';
import type {CrowdOverride} from '@/lib/data/types';
import {useCrowdTick} from '@/lib/hooks/use-crowd-tick';
import {useCurrentHour} from '@/lib/hooks/use-current-hour';
import {cn} from '@/lib/utils';
import {crowdPercent, occupancyLevel} from '@/lib/occupancy';

const tone = {
  low: 'bg-success',
  moderate: 'bg-warning',
  high: 'bg-primary'
} as const;

const levelKey = {
  low: 'low',
  moderate: 'moderate',
  high: 'high'
} as const;

export function CrowdGauge({
  spaceId,
  override = 'auto',
  label,
  compact = false,
  showLevel = true,
  className
}: {
  spaceId: string;
  override?: CrowdOverride;
  label: string;
  compact?: boolean;
  showLevel?: boolean;
  className?: string;
}) {
  const t = useTranslations('spacesPage');
  const tick = useCrowdTick();
  const hour = useCurrentHour();
  const value = crowdPercent(spaceId, hour, tick, override);
  const level = occupancyLevel(value);
  const forced = override !== 'auto';

  return (
    <div className={cn('space-y-2', compact && 'space-y-1.5', className)}>
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
          <span className={cn('size-1.5 rounded-full', tone[level])} />
          {value}%
          {showLevel ? (
            <span className="font-normal text-muted-foreground">
              · {t(levelKey[level])}
            </span>
          ) : null}
          {forced ? <LockKeyhole className="size-3 text-primary" aria-hidden /> : null}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
        <div
          className={cn('h-full rounded-full transition-all duration-700', tone[level])}
          style={{width: `${value}%`}}
        />
      </div>
    </div>
  );
}
