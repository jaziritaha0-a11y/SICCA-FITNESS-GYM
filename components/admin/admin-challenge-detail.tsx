'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Check, Crown, Flag, Trophy} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {DialogDescription, DialogTitle} from '@/components/ui/dialog';
import {Input} from '@/components/ui/input';
import {Sheet, SheetContent} from '@/components/ui/sheet';
import {useToast} from '@/components/ui/toast';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {
  closeChallenge,
  designateWinner,
  monthlyEntries,
  setEntryScore
} from '@/lib/admin/actions';
import type {Challenge} from '@/lib/data/types';
import {formatDate} from '@/lib/booking';
import {cn} from '@/lib/utils';
import {AdminEmpty} from './admin-panel';

export function AdminChallengeDetail({
  challenge,
  open,
  onOpenChange,
  readOnly
}: {
  challenge: Challenge | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  readOnly: boolean;
}) {
  const t = useTranslations('admin.challenges');
  const tStatus = useTranslations('status');
  const locale = useLocale();
  const data = useDemoData();
  const {toast} = useToast();
  const [scores, setScores] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const current = data.challenges.find((item) => item.id === challenge?.id) ?? challenge;
  const key = locale === 'ar' ? 'ar' : 'fr';
  const entries = current ? monthlyEntries(data.challengeEntries, current.id) : [];
  const winner = entries.find((entry) => entry.id === current?.winnerEntryId);


  const saveScore = async (entryId: string) => {
    setBusy(entryId);
    try {
      await setEntryScore(entryId, Number(scores[entryId]) || 0);
      toast({title: t('scoreSaved'), variant: 'success'});
    } catch {
      toast({title: t('scoreError'), variant: 'destructive'});
    } finally {
      setBusy(null);
    }
  };

  const close = async () => {
    if (!current) return;
    setBusy('close');
    try {
      await closeChallenge(current.id);
      toast({title: t('closedToast'), variant: 'success'});
    } catch {
      toast({title: t('actionError'), variant: 'destructive'});
    } finally {
      setBusy(null);
    }
  };

  const win = async (entryId: string) => {
    if (!current) return;
    setBusy(entryId);
    try {
      await designateWinner(current.id, entryId);
      toast({title: t('winnerSaved'), variant: 'success'});
    } catch {
      toast({title: t('actionError'), variant: 'destructive'});
    } finally {
      setBusy(null);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[min(96vw,580px)] overflow-y-auto">
        <DialogTitle className="pe-8 font-display text-2xl font-extrabold uppercase tracking-wide">
          {current?.title[key] ?? t('detailTitle')}
        </DialogTitle>
        <DialogDescription className="mt-1 text-xs text-muted-foreground">
          {current
            ? `${formatDate(current.startsAt, locale)} — ${formatDate(current.endsAt, locale)}`
            : t('detailDesc')}
        </DialogDescription>

        {current ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge variant="outline">{t(current.period)}</Badge>
            <Badge
              variant={
                current.status === 'active'
                  ? 'success'
                  : current.status === 'finished'
                    ? 'outline'
                    : 'warning'
              }
            >
              {current.status === 'active'
                ? t('active')
                : current.status === 'finished'
                  ? t('finished')
                  : t('upcoming')}
            </Badge>
            <Badge variant="outline">
              {entries.length} {t('participants')}
            </Badge>
            {!readOnly && current.status !== 'finished' ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="ms-auto"
                disabled={busy === 'close'}
                onClick={() => void close()}
                data-testid="challenge-close"
              >
                <Flag />
                {t('close')}
              </Button>
            ) : null}
          </div>
        ) : null}

        {winner ? (
          <div className="mt-4 rounded-xl border border-primary/30 bg-primary/10 p-3">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
              <Crown className="size-3.5" />
              {t('winner')}
            </p>
            <p className="mt-1 font-display text-xl font-bold uppercase">{winner.name}</p>
            <p className="text-xs text-muted-foreground">
              {winner.score} {t('points')} ·{' '}
              {current?.winnerReward?.[key] ?? current?.reward[key]}
            </p>
          </div>
        ) : current ? (
          <p className="mt-4 rounded-lg border border-border bg-surface px-3 py-2 text-[11px] text-muted-foreground">
            {t('noWinner')}
          </p>
        ) : null}

        <div className="mt-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {t('leaderboard')}
          </p>
          {entries.length === 0 ? (
            <AdminEmpty label={t('noEntries')} />
          ) : (
            <div className="mt-2 space-y-1.5">
              {entries.map((entry, index) => {
                const isWinner = entry.id === current?.winnerEntryId;
                return (
                  <div
                    key={entry.id}
                    className={cn(
                      'flex flex-wrap items-center gap-2 rounded-lg border p-2.5',
                      isWinner
                        ? 'border-primary/40 bg-primary/5'
                        : 'border-border bg-surface'
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-7 shrink-0 items-center justify-center rounded-md text-xs font-bold',
                        index === 0
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-surface-raised text-muted-foreground'
                      )}
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold">{entry.name}</p>
                      <p className="text-[9px] text-muted-foreground">
                        {entry.phone ?? '—'} · {t('joined')} {formatDate(entry.joinedAt.slice(0, 10), locale)}
                      </p>
                    </div>
                    {isWinner ? (
                      <Badge variant="default">
                        <Crown className="size-3" />
                        {t('winner')}
                      </Badge>
                    ) : null}
                    {!readOnly ? (
                      <>
                        <div className="flex items-center gap-1">
                          <Input
                            type="number"
                            min={0}
                            value={scores[entry.id] ?? String(entry.score)}
                            onChange={(event) =>
                              setScores((currentScores) => ({
                                ...currentScores,
                                [entry.id]: event.target.value
                              }))
                            }
                            className="h-8 w-20 text-xs"
                            aria-label={t('score')}
                          />
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            className="size-8"
                            disabled={busy === entry.id}
                            onClick={() => void saveScore(entry.id)}
                            data-testid={`entry-score-${entry.id}`}
                            aria-label={t('saveScore')}
                            title={t('saveScore')}
                          >
                            <Check />
                          </Button>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant={isWinner ? 'default' : 'ghost'}
                          disabled={busy === entry.id || isWinner}
                          onClick={() => void win(entry.id)}
                          data-testid={`entry-win-${entry.id}`}
                        >
                          <Trophy />
                          {isWinner ? tStatus('active') : t('designate')}
                        </Button>
                      </>
                    ) : (
                      <Badge variant="outline">
                        {entry.score} {t('points')}
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}


