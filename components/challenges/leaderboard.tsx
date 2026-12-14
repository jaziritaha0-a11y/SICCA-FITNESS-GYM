'use client';

import {useTranslations} from 'next-intl';
import {Crown, Medal} from 'lucide-react';
import {UserAvatar} from '@/components/ui/avatar';
import {Badge} from '@/components/ui/badge';
import {Card} from '@/components/ui/card';
import {rankedEntries} from '@/lib/challenges';
import {formatNumber} from '@/lib/utils';
import type {Challenge, ChallengeEntry} from '@/lib/data/types';

export function Leaderboard({
  challenge,
  entries,
  locale
}: {
  challenge: Challenge;
  entries: ChallengeEntry[];
  locale: string;
}) {
  const t = useTranslations('challengesPage');
  const ranked = rankedEntries(entries).slice(0, 10);
  const top = ranked.slice(0, 3);
  const podium = [top[1], top[0], top[2]].filter(Boolean) as ChallengeEntry[];

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-border p-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="size-1.5 animate-pulse rounded-full bg-primary" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
              {t('leaderboard')}
            </p>
          </div>
          <h3 className="mt-1 font-display text-2xl font-extrabold uppercase tracking-wide">
            {challenge.title[locale === 'ar' ? 'ar' : 'fr']}
          </h3>
        </div>
        <Badge variant="outline">
          {t('participants', {count: entries.length})}
        </Badge>
      </div>

      {ranked.length === 0 ? (
        <p className="p-6 text-sm text-muted-foreground">{t('empty')}</p>
      ) : (
        <>
          <div className="grid grid-cols-3 items-end gap-2 p-5">
            {podium.map((entry) => {
              const rank = ranked.findIndex((item) => item.id === entry.id) + 1;
              return (
                <div
                  key={entry.id}
                  className={`flex flex-col items-center rounded-lg border p-3 text-center ${
                    rank === 1
                      ? 'border-primary/50 bg-primary/10 pb-5'
                      : 'border-border bg-surface'
                  }`}
                >
                  {rank === 1 ? (
                    <Crown className="size-5 text-warning" aria-hidden />
                  ) : (
                    <Medal className="size-5 text-muted-foreground" aria-hidden />
                  )}
                  <UserAvatar
                    size={rank === 1 ? 'lg' : 'default'}
                    className={rank === 1 ? 'mt-1 ring-2 ring-primary/50' : 'mt-1'}
                  />
                  <p className="mt-2 line-clamp-2 text-xs font-semibold">{entry.name}</p>
                  <p className="mt-0.5 font-display text-lg font-extrabold text-primary">
                    {formatNumber(entry.score, locale)}
                  </p>
                  <Badge variant={rank === 1 ? 'solid' : 'outline'} className="mt-1">
                    #{rank}
                  </Badge>
                </div>
              );
            })}
          </div>

          <ul className="divide-y divide-border border-t border-border">
            {ranked.map((entry, index) => (
              <li
                key={entry.id}
                className="flex items-center gap-3 px-5 py-3"
              >
                <span className="w-6 text-center font-display text-lg font-extrabold text-muted-foreground">
                  {index + 1}
                </span>
                <UserAvatar size="sm" />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                  {entry.name}
                </span>
                <span className="font-display text-lg font-extrabold tabular-nums text-primary">
                  {formatNumber(entry.score, locale)}
                </span>
                <span className="text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                  {t('points')}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
