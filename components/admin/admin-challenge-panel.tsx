'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {Button} from '@/components/ui/button';
import {DialogDescription, DialogTitle} from '@/components/ui/dialog';
import {Input} from '@/components/ui/input';
import {Sheet, SheetContent} from '@/components/ui/sheet';
import {useToast} from '@/components/ui/toast';
import {saveChallenge} from '@/lib/admin/actions';
import {addDays, dateOnly, demoToday} from '@/lib/admin/analytics';
import type {Challenge, ChallengePeriod} from '@/lib/data/types';

interface FormState {
  titleFr: string;
  titleAr: string;
  descriptionFr: string;
  descriptionAr: string;
  goalFr: string;
  goalAr: string;
  rewardFr: string;
  rewardAr: string;
  rulesFr: string;
  rulesAr: string;
  startsAt: string;
  endsAt: string;
  period: ChallengePeriod;
  status: Challenge['status'];
}

const inputClass =
  'h-9 rounded-lg border-border bg-surface px-3 text-sm focus-visible:ring-primary/30';
const selectClass =
  'h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-sm outline-none focus:border-primary';

function initialState(challenge: Challenge | null): FormState {
  const today = dateOnly(demoToday());
  return {
    titleFr: challenge?.title.fr ?? '',
    titleAr: challenge?.title.ar ?? '',
    descriptionFr: challenge?.description.fr ?? '',
    descriptionAr: challenge?.description.ar ?? '',
    goalFr: challenge?.goal.fr ?? '',
    goalAr: challenge?.goal.ar ?? '',
    rewardFr: challenge?.reward.fr ?? '',
    rewardAr: challenge?.reward.ar ?? '',
    rulesFr: challenge?.rules.fr.join('\n') ?? '',
    rulesAr: challenge?.rules.ar.join('\n') ?? '',
    startsAt: challenge?.startsAt ?? today,
    endsAt: challenge?.endsAt ?? dateOnly(addDays(demoToday(), 7)),
    period: challenge?.period ?? 'weekly',
    status: challenge?.status ?? 'upcoming'
  };
}

function lines(value: string) {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function AdminChallengePanel({
  open,
  onOpenChange,
  challenge
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  challenge: Challenge | null;
}) {
  const t = useTranslations('admin.challenges');
  const {toast} = useToast();
  const [form, setForm] = useState<FormState>(() => initialState(challenge));
  const [busy, setBusy] = useState(false);


  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({...current, [key]: value}));

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    try {
      await saveChallenge({
        id: challenge?.id,
        slug: challenge?.slug ?? '',
        title: {fr: form.titleFr, ar: form.titleAr},
        description: {fr: form.descriptionFr, ar: form.descriptionAr},
        goal: {fr: form.goalFr, ar: form.goalAr},
        reward: {fr: form.rewardFr, ar: form.rewardAr},
        rules: {fr: lines(form.rulesFr), ar: lines(form.rulesAr)},
        startsAt: form.startsAt,
        endsAt: form.endsAt,
        period: form.period,
        status: form.status,
        winnerEntryId: challenge?.winnerEntryId,
        winnerReward: challenge?.winnerReward,
        closedAt: challenge?.closedAt
      });
      toast({title: t('saved'), variant: 'success'});
      onOpenChange(false);
    } catch {
      toast({title: t('saveError'), variant: 'destructive'});
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[min(96vw,580px)] overflow-y-auto">
        <DialogTitle className="pe-8 font-display text-2xl font-extrabold uppercase tracking-wide">
          {challenge ? t('editTitle') : t('addTitle')}
        </DialogTitle>
        <DialogDescription className="mt-1 text-xs text-muted-foreground">
          {t('formDesc')}
        </DialogDescription>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('titleFr')}</span>
              <Input
                data-testid="challenge-title-fr"
                value={form.titleFr}
                onChange={(event) => set('titleFr', event.target.value)}
                className={inputClass}
                required
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('titleAr')}</span>
              <Input
                data-testid="challenge-title-ar"
                dir="rtl"
                value={form.titleAr}
                onChange={(event) => set('titleAr', event.target.value)}
                className={inputClass}
                required
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('descriptionFr')}</span>
              <textarea
                data-testid="challenge-description-fr"
                value={form.descriptionFr}
                onChange={(event) => set('descriptionFr', event.target.value)}
                className="min-h-16 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
                required
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('descriptionAr')}</span>
              <textarea
                data-testid="challenge-description-ar"
                dir="rtl"
                value={form.descriptionAr}
                onChange={(event) => set('descriptionAr', event.target.value)}
                className="min-h-16 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
                required
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('goalFr')}</span>
              <Input
                value={form.goalFr}
                onChange={(event) => set('goalFr', event.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('goalAr')}</span>
              <Input
                dir="rtl"
                value={form.goalAr}
                onChange={(event) => set('goalAr', event.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('rewardFr')}</span>
              <Input
                value={form.rewardFr}
                onChange={(event) => set('rewardFr', event.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('rewardAr')}</span>
              <Input
                dir="rtl"
                value={form.rewardAr}
                onChange={(event) => set('rewardAr', event.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('rulesFr')}</span>
              <textarea
                value={form.rulesFr}
                onChange={(event) => set('rulesFr', event.target.value)}
                className="min-h-20 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
                placeholder={t('rulesHint')}
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('rulesAr')}</span>
              <textarea
                dir="rtl"
                value={form.rulesAr}
                onChange={(event) => set('rulesAr', event.target.value)}
                className="min-h-20 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
                placeholder={t('rulesHint')}
              />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('startsAt')}</span>
              <input
                type="date"
                value={form.startsAt}
                onChange={(event) => set('startsAt', event.target.value)}
                className={selectClass}
                required
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('endsAt')}</span>
              <input
                type="date"
                value={form.endsAt}
                onChange={(event) => set('endsAt', event.target.value)}
                className={selectClass}
                required
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('period')}</span>
              <select
                value={form.period}
                onChange={(event) => set('period', event.target.value as ChallengePeriod)}
                className={selectClass}
              >
                <option value="daily">{t('daily')}</option>
                <option value="weekly">{t('weekly')}</option>
                <option value="monthly">{t('monthly')}</option>
              </select>
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('statusLabel')}</span>
              <select
                value={form.status}
                onChange={(event) =>
                  set('status', event.target.value as Challenge['status'])
                }
                className={selectClass}
              >
                <option value="upcoming">{t('upcoming')}</option>
                <option value="active">{t('active')}</option>
                <option value="finished">{t('finished')}</option>
              </select>
            </label>
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={busy}
            data-testid="challenge-save"
          >
            {busy ? t('saving') : t('save')}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}

