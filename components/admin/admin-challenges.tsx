'use client';

import {useTranslations} from 'next-intl';
import {Badge} from '@/components/ui/badge';
import {Card} from '@/components/ui/card';
import {formatDate} from '@/lib/booking';
import {formatNumber} from '@/lib/utils';
import type {Challenge, ChallengeEntry} from '@/lib/data/types';

export function AdminChallenges({
  entries,
  challenges,
  locale,
  limit
}: {
  entries: ChallengeEntry[];
  challenges: Challenge[];
  locale: string;
  limit?: number;
}) {
  const t = useTranslations('admin');
  const key = locale === 'ar' ? 'ar' : 'fr';
  const rows = [...entries]
    .sort((a, b) => b.joinedAt.localeCompare(a.joinedAt))
    .slice(0, limit ?? entries.length);

  return (
    <div className="space-y-2">
      {rows.length === 0 ? (
        <Card className="p-6 text-sm text-muted-foreground">{t('empty')}</Card>
      ) : (
        rows.map((entry) => {
          const challenge = challenges.find((item) => item.id === entry.challengeId);
          return (
            <Card
              key={entry.id}
              data-testid={`admin-entry-${entry.id}`}
              className="flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <div className="min-w-0">
                <p className="font-semibold">{entry.name}</p>
                <p className="text-xs text-muted-foreground">
                  {entry.phone ?? '—'} · {formatDate(entry.joinedAt.slice(0, 10), locale)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">
                  {challenge?.title[key] ?? t('challenge')}
                </Badge>
                <Badge variant="default">
                  {formatNumber(entry.score, locale)} {t('points')}
                </Badge>
              </div>
            </Card>
          );
        })
      )}
    </div>
  );
}
