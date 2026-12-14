'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Flame} from 'lucide-react';
import {PageHeader} from '@/components/sections/page-header';
import {Badge} from '@/components/ui/badge';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {ChallengeCard} from '@/components/challenges/challenge-card';
import {Leaderboard} from '@/components/challenges/leaderboard';
import {JoinDialog} from '@/components/challenges/join-dialog';
import type {Challenge} from '@/lib/data/types';

export function ChallengesPage() {
  const t = useTranslations('challengesPage');
  const locale = useLocale();
  const data = useDemoData();
  const [selected, setSelected] = useState<Challenge | null>(null);
  const [open, setOpen] = useState(false);

  const daily =
    data.challenges.find(
      (challenge) => challenge.period === 'daily' && challenge.status === 'active'
    ) ?? data.challenges.find((challenge) => challenge.period === 'daily');
  const weekly =
    data.challenges.find(
      (challenge) => challenge.period === 'weekly' && challenge.status === 'active'
    ) ?? data.challenges.find((challenge) => challenge.period === 'weekly');
  const others = data.challenges.filter(
    (challenge) => challenge.id !== daily?.id && challenge.id !== weekly?.id
  );

  const openJoin = (challenge: Challenge) => {
    setSelected(challenge);
    setOpen(true);
  };

  return (
    <>
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        aside={
          <Badge variant="outline">
            <Flame className="size-3 text-primary" />
            {data.challenges.filter((challenge) => challenge.status === 'active').length}{' '}
            {t('active')}
          </Badge>
        }
      />

      <section className="container py-10 sm:py-14">
        <div className="grid gap-6 xl:grid-cols-2">
          {daily ? (
            <ChallengeCard
              challenge={daily}
              entries={data.challengeEntries}
              locale={locale}
              featured
              onJoin={() => openJoin(daily)}
            />
          ) : null}
          {weekly ? (
            <ChallengeCard
              challenge={weekly}
              entries={data.challengeEntries}
              locale={locale}
              featured
              onJoin={() => openJoin(weekly)}
            />
          ) : null}
        </div>

        <div className="mt-10 grid gap-6 xl:grid-cols-2">
          {daily ? (
            <Leaderboard
              challenge={daily}
              entries={data.challengeEntries.filter(
                (entry) => entry.challengeId === daily.id
              )}
              locale={locale}
            />
          ) : null}
          {weekly ? (
            <Leaderboard
              challenge={weekly}
              entries={data.challengeEntries.filter(
                (entry) => entry.challengeId === weekly.id
              )}
              locale={locale}
            />
          ) : null}
        </div>

        {others.length > 0 ? (
          <div className="mt-12">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide">
                {t('all')}
              </h2>
              <Badge variant="outline">{others.length}</Badge>
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-3">
              {others.map((challenge) => (
                <ChallengeCard
                  key={challenge.id}
                  challenge={challenge}
                  entries={data.challengeEntries}
                  locale={locale}
                  onJoin={() => openJoin(challenge)}
                />
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <JoinDialog
        key={selected?.id ?? 'none'}
        challenge={selected}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}
