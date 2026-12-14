'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {
  Activity,
  Armchair,
  Coffee,
  Dumbbell,
  Flame,
  HeartPulse,
  Users,
  Waves,
  type LucideIcon
} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {useToast} from '@/components/ui/toast';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {useCurrentHour} from '@/lib/hooks/use-current-hour';
import {crowdPercent, occupancyLevel} from '@/lib/occupancy';
import {updateAdminSettings} from '@/lib/admin/actions';
import type {CrowdOverride, Space} from '@/lib/data/types';
import {cn, formatNumber} from '@/lib/utils';
import {AdminPanel, PanelHeader} from './admin-panel';

const icons: Record<Space['icon'], LucideIcon> = {
  dumbbell: Dumbbell,
  waves: Waves,
  flame: Flame,
  activity: Activity,
  coffee: Coffee,
  armchair: Armchair,
  'heart-pulse': HeartPulse
};

const levels = ['auto', 'low', 'moderate', 'high'] as const;

const levelTone = {
  low: 'text-success',
  moderate: 'text-warning',
  high: 'text-destructive',
  auto: 'text-primary'
} as const;

export function AdminSpaces() {
  const t = useTranslations('admin.spaces');
  const locale = useLocale();
  const data = useDemoData();
  const {toast} = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const hour = useCurrentHour();
  const key = locale === 'ar' ? 'ar' : 'fr';
  const overrides = data.settings.crowdOverrides;
  const avg = Math.round(
    data.spaces.reduce(
      (total, space) =>
        total + crowdPercent(space.id, hour, 0, overrides[space.id] ?? 'auto'),
      0
    ) / Math.max(1, data.spaces.length)
  );
  const totalCapacity = data.spaces.reduce((total, space) => total + space.capacity, 0);
  const reservable = data.spaces.filter((space) => space.reservable).length;
  const coachBySpace = (spaceId: string) =>
    data.coaches.filter((coach) => coach.spaceIds.includes(spaceId));

  const changeOverride = async (space: Space, value: CrowdOverride) => {
    setBusy(space.id);
    try {
      await updateAdminSettings({
        crowdOverrides: {...overrides, [space.id]: value}
      });
      toast({title: t('updated'), variant: 'success'});
    } catch {
      toast({title: t('updateError'), variant: 'destructive'});
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-primary">
          {t('eyebrow')}
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
          {t('title')}
        </h1>
        <p className="mt-1 max-w-2xl text-xs text-muted-foreground sm:text-sm">
          {t('description')}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {label: t('spacesCount'), value: formatNumber(data.spaces.length, locale)},
          {label: t('capacity'), value: formatNumber(totalCapacity, locale)},
          {label: t('reservable'), value: formatNumber(reservable, locale)},
          {label: t('avgNow'), value: `${avg}%`}
        ].map((metric) => (
          <AdminPanel key={metric.label} className="p-4">
            <p className="font-display text-2xl font-extrabold">{metric.value}</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              {metric.label}
            </p>
          </AdminPanel>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-3">
        {data.spaces.map((space) => {
          const Icon = icons[space.icon];
          const override = overrides[space.id] ?? 'auto';
          const current = crowdPercent(space.id, hour, 0, override);
          const level = occupancyLevel(current);
          const coaches = coachBySpace(space.id);
          const series = Array.from({length: 16}, (_, index) => {
            const pointHour = index + 7;
            return {
              hour: pointHour,
              value: crowdPercent(space.id, pointHour, 0, override)
            };
          });
          return (
            <AdminPanel key={space.id} className="animate-fade-up overflow-hidden">
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </span>
                    <div>
                      <h2 className="font-display text-xl font-bold uppercase leading-tight">
                        {space.name[key]}
                      </h2>
                      <p className="text-[10px] text-muted-foreground">
                        {space.openHours} · {space.capacity} {t('people')}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant={space.active ? 'success' : 'outline'}>
                      {space.active ? t('open') : t('closed')}
                    </Badge>
                    {space.reservable ? (
                      <Badge variant="outline">{t('bookable')}</Badge>
                    ) : null}
                  </div>
                </div>

                <p className="mt-2 line-clamp-2 min-h-8 text-[11px] text-muted-foreground">
                  {space.description[key]}
                </p>

                <div className="mt-3 flex items-center gap-3">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-full border-4 border-primary/15">
                    <span className={cn('font-display text-lg font-extrabold', levelTone[level])}>
                      {current}%
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-semibold">{t(`level.${level}`)}</span>
                      <span className="text-muted-foreground">
                        {t('nowAt', {hour: String(hour).padStart(2, '0')})}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-raised">
                      <div
                        className={cn(
                          'h-full rounded-full',
                          level === 'high'
                            ? 'bg-destructive'
                            : level === 'moderate'
                              ? 'bg-warning'
                              : 'bg-success'
                        )}
                        style={{width: `${current}%`}}
                      />
                    </div>
                  </div>
                </div>

                <div
                  className="mt-3 grid items-end gap-0.5 rounded-lg border border-border bg-background/40 p-2"
                  style={{gridTemplateColumns: 'repeat(16, minmax(0, 1fr))'}}
                >
                  {series.map((point) => (
                    <div key={point.hour} className="group relative flex h-12 items-end">
                      <div
                        className={cn(
                          'w-full rounded-sm',
                          point.hour === hour ? 'bg-primary' : 'bg-primary/25'
                        )}
                        style={{height: `${Math.max(6, point.value)}%`}}
                        title={`${String(point.hour).padStart(2, '0')}:00 · ${point.value}%`}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-1 flex justify-between text-[8px] text-muted-foreground">
                  <span>07:00</span>
                  <span>14:00</span>
                  <span>22:00</span>
                </div>

                <div className="mt-3">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    {t('coaches')}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {coaches.length ? (
                      coaches.map((coach) => (
                        <Badge key={coach.id} variant="outline">
                          <Users className="size-3" />
                          {coach.fullName}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-[10px] text-muted-foreground">{t('noCoach')}</span>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1">
                  {space.equipment[key].slice(0, 5).map((item) => (
                    <span
                      key={item}
                      className="rounded-md border border-border bg-surface px-1.5 py-0.5 text-[9px] text-muted-foreground"
                    >
                      {item}
                    </span>
                  ))}
                </div>

                <label className="mt-3 block space-y-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  <span>{t('override')}</span>
                  <select
                    value={override}
                    disabled={busy === space.id}
                    data-testid={`space-override-${space.id}`}
                    onChange={(event) =>
                      void changeOverride(space, event.target.value as CrowdOverride)
                    }
                    className="h-8 w-full rounded-lg border border-border bg-surface px-2 text-xs outline-none focus:border-primary"
                  >
                    {levels.map((level) => (
                      <option key={level} value={level}>
                        {t(`overrideLevel.${level}`)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </AdminPanel>
          );
        })}
      </div>

      <AdminPanel>
        <PanelHeader title={t('legendTitle')} subtitle={t('legendDesc')} />
        <div className="flex flex-wrap gap-3 p-4 text-xs">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-success" />
            {t('level.low')} &lt; 40%
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-warning" />
            {t('level.moderate')} 40–71%
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-destructive" />
            {t('level.high')} ≥ 72%
          </span>
          <span className="ms-auto text-[10px] text-muted-foreground">
            {t('simulatedNote')}
          </span>
        </div>
      </AdminPanel>
    </div>
  );
}
