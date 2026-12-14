'use client';

import {useTranslations} from 'next-intl';
import {CalendarDays, Check, Flame, Gift, Target, Users} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {Card} from '@/components/ui/card';
import {formatDate} from '@/lib/booking';
import {ChallengeCountdown} from '@/components/challenges/countdown';
import type {Challenge, ChallengeEntry} from '@/lib/data/types';

export function ChallengeCard({
  challenge,
  entries,
  locale,
  featured = false,
  onJoin
}: {
  challenge: Challenge;
  entries: ChallengeEntry[];
  locale: string;
  featured?: boolean;
  onJoin: () => void;
}) {
  const t = useTranslations('challengesPage');
  const tStatus = useTranslations('status');
  const key = locale === 'ar' ? 'ar' : 'fr';
  const rules = challenge.rules[key];
  const participants = entries.filter((entry) => entry.challengeId === challenge.id);

  return (
    <Card
      glow={featured}
      className={`relative overflow-hidden p-6 ${featured ? 'border-primary/30' : ''}`}
    >
      <div className="ambient-grid absolute inset-0 opacity-25" aria-hidden />
      <div
        className="absolute -end-12 -top-12 size-40 rounded-full bg-primary/15 blur-3xl"
        aria-hidden
      />
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="default">
            <Flame className="size-3.5" />
            {t(challenge.period)}
          </Badge>
          <Badge
            variant={
              challenge.status === 'active'
                ? 'success'
                : challenge.status === 'upcoming'
                  ? 'warning'
                  : 'outline'
            }
          >
            {tStatus(challenge.status)}
          </Badge>
        </div>

        <h2
          className={`mt-4 font-display font-extrabold uppercase leading-none tracking-tight ${
            featured ? 'text-3xl sm:text-4xl' : 'text-2xl'
          }`}
        >
          {challenge.title[key]}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {challenge.description[key]}
        </p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <Badge variant="outline">
            <Target className="size-3 text-primary" />
            {t('goal')}: {challenge.goal[key]}
          </Badge>
          <Badge variant="outline">
            <Gift className="size-3 text-primary" />
            {t('reward')}: {challenge.reward[key]}
          </Badge>
          <Badge variant="outline">
            <Users className="size-3 text-primary" />
            {t('participants', {count: participants.length})}
          </Badge>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <CalendarDays className="size-3.5 text-primary" />
          {formatDate(challenge.startsAt, locale, {day: 'numeric', month: 'short'})} —{' '}
          {formatDate(challenge.endsAt, locale, {day: 'numeric', month: 'short'})}
        </div>

        {featured ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <ChallengeCountdown
              endsAt={challenge.endsAt}
              label={t('endsIn')}
              labels={{
                days: t('days'),
                hours: t('hours'),
                minutes: t('minutes'),
                seconds: t('seconds')
              }}
            />
            <ul className="space-y-1.5 rounded-md border border-border bg-surface/80 p-3 text-xs text-muted-foreground">
              {rules.map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-success" />
                  {rule}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <Button
          type="button"
          className="mt-5 w-full"
          variant={featured ? 'default' : 'outline'}
          onClick={onJoin}
          disabled={challenge.status !== 'active'}
          data-testid={`challenge-join-${challenge.id}`}
        >
          {challenge.status === 'active' ? t('join') : tStatus(challenge.status)}
        </Button>
      </div>
    </Card>
  );
}
