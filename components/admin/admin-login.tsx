'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {ArrowLeft, ArrowRight, KeyRound, LockKeyhole, ShieldCheck, UserRound} from 'lucide-react';
import {Link, useRouter} from '@/i18n/navigation';
import {Brand} from '@/components/layout/brand';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {authenticate, writeAdminSession} from '@/lib/admin/session';

export function AdminLogin() {
  const t = useTranslations('adminLogin');
  const common = useTranslations('common');
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(false);
    setBusy(true);
    const session = authenticate(username, password);
    if (!session) {
      setError(true);
      setBusy(false);
      return;
    }
    writeAdminSession(session);
    router.push('/admin');
    router.refresh();
  };

  const fill = (account: 'admin' | 'coach') => {
    setUsername(account);
    setPassword(account);
    setError(false);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#08080A]">
      <div className="ambient-grid absolute inset-0 opacity-25" aria-hidden />
      <div className="absolute -start-32 top-0 size-[520px] rounded-full bg-primary/15 blur-[150px]" aria-hidden />
      <div className="absolute -end-40 bottom-0 size-[420px] rounded-full bg-primary/10 blur-[130px]" aria-hidden />

      <div className="relative mx-auto grid min-h-screen max-w-7xl items-center gap-10 px-5 py-10 lg:grid-cols-[1.1fr_.9fr] lg:px-10">
        <div className="hidden lg:block">
          <Brand />
          <p className="eyebrow mt-16">
            <span className="h-px w-8 bg-primary" />
            {t('eyebrow')}
          </p>
          <h1 className="mt-5 max-w-2xl font-display text-5xl font-extrabold uppercase leading-[0.92] tracking-tight xl:text-7xl">
            {t('title')}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">
            {t('description')}
          </p>
          <div className="mt-10 grid max-w-xl grid-cols-3 gap-3">
            {[
              {value: '320+', label: t('statMembers')},
              {value: '7', label: t('statSpaces')},
              {value: '24/7', label: t('statLive')}
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-border bg-[#121214]/80 p-4 backdrop-blur"
              >
                <p className="font-display text-2xl font-extrabold text-primary">
                  {item.value}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Brand />
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-primary"
            >
              <ArrowLeft className="flip-rtl size-3.5" />
              {t('back')}
            </Link>
          </div>

          <div className="rounded-2xl border border-border/80 bg-[#121214]/95 p-6 shadow-panel backdrop-blur sm:p-8">
            <span className="flex size-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
              <ShieldCheck className="size-5" />
            </span>
            <h2 className="mt-5 font-display text-3xl font-extrabold uppercase tracking-wide">
              {t('loginTitle')}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{t('loginDesc')}</p>

            <form onSubmit={submit} className="mt-6 space-y-4">
              <label className="block space-y-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <span>{t('username')}</span>
                <div className="relative">
                  <UserRound className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    data-testid="admin-login-username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    autoComplete="username"
                    className="ps-9"
                    required
                  />
                </div>
              </label>
              <label className="block space-y-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <span>{t('password')}</span>
                <div className="relative">
                  <LockKeyhole className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    data-testid="admin-login-password"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    className="ps-9"
                    required
                  />
                </div>
              </label>
              {error ? (
                <p
                  data-testid="admin-login-error"
                  className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive"
                >
                  {t('error')}
                </p>
              ) : null}
              <Button
                type="submit"
                className="w-full"
                disabled={busy}
                data-testid="admin-login-submit"
              >
                <KeyRound />
                {t('submit')}
                <ArrowRight className="flip-rtl" />
              </Button>
            </form>

            <div className="mt-6 border-t border-border pt-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {t('demo')}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fill('admin')}
                  data-testid="admin-demo-admin"
                  className="rounded-lg border border-border bg-surface px-3 py-2.5 text-start transition-colors hover:border-primary/50 hover:bg-primary/5"
                >
                  <span className="block text-xs font-bold text-foreground">
                    {t('adminLabel')}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-muted-foreground">
                    admin / admin
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => fill('coach')}
                  data-testid="admin-demo-coach"
                  className="rounded-lg border border-border bg-surface px-3 py-2.5 text-start transition-colors hover:border-primary/50 hover:bg-primary/5"
                >
                  <span className="block text-xs font-bold text-foreground">
                    {t('coachLabel')}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-muted-foreground">
                    coach / coach
                  </span>
                </button>
              </div>
              <p className="mt-3 text-[10px] leading-relaxed text-muted-foreground">
                {t('sessionNote')}
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
            >
              <ArrowLeft className="flip-rtl size-3.5" />
              {t('back')}
            </Link>
            <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {common('demo')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
