'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {CheckCircle2, Loader2} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {ChallengeError, joinChallenge} from '@/lib/challenges';
import {localPhone} from '@/lib/booking';
import type {Challenge, ChallengeEntry} from '@/lib/data/types';

export function JoinDialog({
  challenge,
  open,
  onOpenChange
}: {
  challenge: Challenge | null;
  open: boolean;
  onOpenChange: (value: boolean) => void;
}) {
  const t = useTranslations('challengesPage');
  const locale = useLocale();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [entry, setEntry] = useState<ChallengeEntry | null>(null);

  if (!challenge) return null;
  const key = locale === 'ar' ? 'ar' : 'fr';

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!name.trim() || !localPhone(phone)) {
      setError(t('invalidPhone'));
      return;
    }
    setSubmitting(true);
    try {
      const created = await joinChallenge({
        challengeId: challenge.id,
        name,
        phone
      });
      setEntry(created);
    } catch (cause) {
      setError(
        cause instanceof ChallengeError && cause.code === 'not_found'
          ? t('error')
          : t('error')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
            {t(challenge.period)}
          </p>
          <DialogTitle>{t('joinTitle')}</DialogTitle>
          <DialogDescription>
            {challenge.title[key]} · {t('joinDesc')}
          </DialogDescription>
        </DialogHeader>

        {entry ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-success/30 bg-success/10 p-4">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
              <div>
                <p className="font-semibold text-success">{t('success')}</p>
                <p className="mt-1 text-xs text-muted-foreground">{t('successDesc')}</p>
              </div>
            </div>
            <Button className="w-full" onClick={() => onOpenChange(false)}>
              {t('leaderboard')}
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="challenge-name" className="text-xs font-semibold">
                {t('name')}
              </label>
              <Input
                id="challenge-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={t('namePlaceholder')}
                autoComplete="name"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="challenge-phone" className="text-xs font-semibold">
                {t('phone')}
              </label>
              <Input
                id="challenge-phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder={t('phonePlaceholder')}
                inputMode="tel"
                autoComplete="tel"
                required
              />
              <p className="text-[10px] text-muted-foreground">{t('phoneHint')}</p>
            </div>
            {error ? (
              <p role="alert" className="text-xs font-semibold text-destructive">
                {error}
              </p>
            ) : null}
            <Button
              type="submit"
              className="w-full"
              disabled={submitting}
              data-testid="challenge-submit"
            >
              {submitting ? <Loader2 className="animate-spin" /> : <CheckCircle2 />}
              {submitting ? t('joining') : t('submit')}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
