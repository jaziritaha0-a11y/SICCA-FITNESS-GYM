'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {
  ChevronRight,
  Crown,
  Flame,
  Pencil,
  Plus,
  Target,
  Timer,
  Trophy,
  Users
} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {daysBetween, demoToday, dateOnly} from '@/lib/admin/analytics';
import type {AdminSession} from '@/lib/admin/session';
import type {Challenge} from '@/lib/data/types';
import {formatDate} from '@/lib/booking';
import {formatNumber} from '@/lib/utils';
import {AdminEmpty, AdminPanel} from './admin-panel';
import {AdminChallengePanel} from './admin-challenge-panel';
import {AdminChallengeDetail} from './admin-challenge-detail';

export function AdminChallenges({session}: {session: AdminSession}) {
  const t = useTranslations('admin.challenges');
  const locale = useLocale();
  const data = useDemoData();
  const [filter, setFilter] = useState('all');
  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState<Challenge | null>(null);
  const [detail, setDetail] = useState<Challenge | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const key = locale === 'ar' ? 'ar' : 'fr';
  const readOnly = session.role === 'coach';
  const today = dateOnly(demoToday());
  const challenges = data.challenges
    .filter((challenge) => filter === 'all' || challenge.status === filter)
    .sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  const active = data.challenges.filter((challenge) => challenge.status === 'active');
  const entries = data.challengeEntries;
  const endingSoon = active.filter(
    (challenge) => daysBetween(today, challenge.endsAt) <= 3
  ).length;
  const participants = new Set(entries.map((entry) => entry.memberId ?? entry.phone)).size;

  const openDetail = (challenge: Challenge) => {
    setDetail(challenge);
    setDetailOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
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
        {!readOnly ? (
          <Button
            type="button"
            size="sm"
            data-testid="challenge-add"
            onClick={() => {
              setEditing(null);
              setPanelOpen(true);
            }}
          >
            <Plus />
            {t('add')}
          </Button>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {label: t('totalChallenges'), value: data.challenges.length, icon: Trophy},
          {label: t('activeChallenges'), value: active.length, icon: Flame},
          {label: t('endingSoon'), value: endingSoon, icon: Timer},
          {label: t('participantsTotal'), value: participants, icon: Users}
        ].map((metric) => (
          <AdminPanel key={metric.label} className="flex items-center gap-3 p-4">
            <span className="flex size-9 items-center justify-center rounded-lg bg-surface text-primary">
              <metric.icon className="size-4" />
            </span>
            <div>
              <p className="font-display text-2xl font-extrabold leading-none">
                {formatNumber(metric.value, locale)}
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {metric.label}
              </p>
            </div>
          </AdminPanel>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {[
            ['all', t('all')],
            ['active', t('active')],
            ['upcoming', t('upcoming')],
            ['finished', t('finished')]
          ].map(([value, label]) => (
            <Button
              key={value}
              type="button"
              size="sm"
              variant={filter === value ? 'default' : 'outline'}
              onClick={() => setFilter(value)}
            >
              {label}
            </Button>
          ))}
        </div>
        <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          {formatNumber(challenges.length, locale)}
        </span>
      </div>

      {challenges.length === 0 ? (
        <AdminPanel>
          <AdminEmpty label={t('empty')} />
        </AdminPanel>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {challenges.map((challenge) => {
            const challengeEntries = entries
              .filter((entry) => entry.challengeId === challenge.id)
              .sort((a, b) => b.score - a.score);
            const leader = challengeEntries[0];
            const winner = challengeEntries.find(
              (entry) => entry.id === challenge.winnerEntryId
            );
            const remaining = daysBetween(today, challenge.endsAt);
            return (
              <AdminPanel key={challenge.id} className="overflow-hidden">
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Trophy className="size-5" />
                      </span>
                      <div>
                        <h2 className="font-display text-xl font-bold uppercase leading-tight">
                          {challenge.title[key]}
                        </h2>
                        <p className="mt-0.5 text-[10px] text-muted-foreground">
                          {formatDate(challenge.startsAt, locale)} —{' '}
                          {formatDate(challenge.endsAt, locale)}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge
                        variant={
                          challenge.status === 'active'
                            ? 'success'
                            : challenge.status === 'finished'
                              ? 'outline'
                              : 'warning'
                        }
                      >
                        {challenge.status === 'active'
                          ? t('active')
                          : challenge.status === 'finished'
                            ? t('finished')
                            : t('upcoming')}
                      </Badge>
                      <Badge variant="outline">{t(challenge.period)}</Badge>
                    </div>
                  </div>

                  <p className="mt-2 line-clamp-2 min-h-8 text-[11px] text-muted-foreground">
                    {challenge.description[key]}
                  </p>

                  <div className="mt-2 grid gap-1.5 rounded-lg border border-border bg-surface p-2.5 text-[10px] sm:grid-cols-2">
                    <p className="flex items-center gap-1.5">
                      <Target className="size-3 text-primary" />
                      <span className="text-muted-foreground">{t('goal')}:</span>{' '}
                      <span className="truncate font-medium">{challenge.goal[key]}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Crown className="size-3 text-primary" />
                      <span className="text-muted-foreground">{t('reward')}:</span>{' '}
                      <span className="truncate font-medium">{challenge.reward[key]}</span>
                    </p>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <div className="rounded-lg border border-border bg-surface p-2">
                      <p className="font-display text-lg font-bold leading-none">
                        {challengeEntries.length}
                      </p>
                      <p className="text-[9px] text-muted-foreground">{t('entries')}</p>
                    </div>
                    <div className="rounded-lg border border-border bg-surface p-2">
                      <p className="truncate font-display text-sm font-bold leading-tight">
                        {leader?.name ?? '—'}
                      </p>
                      <p className="text-[9px] text-muted-foreground">{t('leader')}</p>
                    </div>
                    <div className="rounded-lg border border-border bg-surface p-2">
                      <p className="font-display text-lg font-bold leading-none">
                        {challenge.status === 'finished'
                          ? t('done')
                          : `${remaining} ${t('days')}`}
                      </p>
                      <p className="text-[9px] text-muted-foreground">{t('remaining')}</p>
                    </div>
                  </div>

                  {winner ? (
                    <p className="mt-2 flex items-center gap-1.5 rounded-lg border border-primary/25 bg-primary/5 px-2.5 py-1.5 text-[10px]">
                      <Crown className="size-3 text-primary" />
                      <span className="font-semibold">{winner.name}</span>
                      <span className="text-muted-foreground">
                        · {winner.score} {t('points')}
                      </span>
                    </p>
                  ) : null}

                  <div className="mt-3 flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => openDetail(challenge)}
                      data-testid={`challenge-detail-${challenge.id}`}
                    >
                      {t('details')}
                      <ChevronRight className="flip-rtl" />
                    </Button>
                    {!readOnly ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditing(challenge);
                          setPanelOpen(true);
                        }}
                        aria-label={t('edit')}
                      >
                        <Pencil />
                        {t('edit')}
                      </Button>
                    ) : null}
                  </div>
                </div>
              </AdminPanel>
            );
          })}
        </div>
      )}

      {!readOnly && panelOpen ? (
        <AdminChallengePanel
          key={editing?.id ?? 'new-challenge'}
          open
          onOpenChange={setPanelOpen}
          challenge={editing}
        />
      ) : null}
      {detailOpen ? (
        <AdminChallengeDetail
          key={detail?.id ?? 'challenge-detail'}
          challenge={detail}
          open
          onOpenChange={setDetailOpen}
          readOnly={readOnly}
        />
      ) : null}
    </div>
  );
}
