'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {Clock3, MapPin, RotateCcw, Save, Share2, TimerReset, Wallet} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle
} from '@/components/ui/dialog';
import {Input} from '@/components/ui/input';
import {Switch} from '@/components/ui/switch';
import {useToast} from '@/components/ui/toast';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {SEED_DATA} from '@/lib/data';
import {resetDemoData, updateAdminSettings} from '@/lib/admin/actions';
import type {AdminSession} from '@/lib/admin/session';
import type {AppSettings} from '@/lib/data/types';
import {AdminPanel, PanelHeader} from './admin-panel';

const inputClass =
  'h-9 rounded-lg border-border bg-surface px-3 text-sm focus-visible:ring-primary/30';

interface FormState {
  whatsapp: string;
  phone: string;
  email: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  addressFr: string;
  addressAr: string;
  hours: AppSettings['hours'];
  rates: AppSettings['externalCoachRates'];
  singleSessions: AppSettings['singleSessions'];
  cashOnly: boolean;
  demoMode: boolean;
}

function toForm(settings: AppSettings): FormState {
  return {
    whatsapp: settings.whatsapp,
    phone: settings.phone,
    email: settings.email,
    instagram: settings.instagram,
    facebook: settings.facebook,
    tiktok: settings.tiktok,
    addressFr: settings.address.fr,
    addressAr: settings.address.ar,
    hours: settings.hours.map((entry) => ({...entry, days: {...entry.days}, hours: {...entry.hours}})),
    rates: {...settings.externalCoachRates},
    singleSessions: settings.singleSessions.map((session) => ({
      ...session,
      name: {...session.name}
    })),
    cashOnly: settings.cashOnly,
    demoMode: settings.demoMode
  };
}

export function AdminSettings({session}: {session: AdminSession}) {
  const t = useTranslations('admin.settings');
  const data = useDemoData();
  const {toast} = useToast();
  const [form, setForm] = useState<FormState>(() => toForm(data.settings));
  const [busy, setBusy] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);


  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({...current, [key]: value}));

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    try {
      await updateAdminSettings({
        whatsapp: form.whatsapp,
        phone: form.phone,
        email: form.email,
        instagram: form.instagram,
        facebook: form.facebook,
        tiktok: form.tiktok,
        address: {fr: form.addressFr, ar: form.addressAr},
        hours: form.hours,
        externalCoachRates: form.rates,
        singleSessions: form.singleSessions,
        cashOnly: form.cashOnly,
        demoMode: form.demoMode
      });
      toast({title: t('saved'), variant: 'success'});
    } catch {
      toast({title: t('saveError'), variant: 'destructive'});
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    setBusy(true);
    try {
      await resetDemoData();
      setForm(toForm(SEED_DATA.settings));
      toast({title: t('resetDone'), variant: 'success'});
      setResetOpen(false);
    } catch {
      toast({title: t('saveError'), variant: 'destructive'});
    } finally {
      setBusy(false);
    }
  };

  const rateKeys = [
    ['boxePerHour', t('boxeRate')],
    ['gymPerHour', t('gymRate')],
    ['piscinePerHour', t('poolRate')],
    ['extraAthlete', t('extraAthlete')]
  ] as const;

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

      {session.role !== 'admin' ? (
        <AdminPanel className="p-5 text-sm text-muted-foreground">
          {t('adminOnly')}
        </AdminPanel>
      ) : (
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 xl:grid-cols-2">
            <AdminPanel>
              <PanelHeader title={t('contactTitle')} subtitle={t('contactDesc')} />
              <div className="grid gap-3 p-4 sm:grid-cols-2">
                <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Share2 className="size-3" />
                    WhatsApp
                  </span>
                  <Input
                    value={form.whatsapp}
                    onChange={(event) => set('whatsapp', event.target.value)}
                    className={inputClass}
                    required
                  />
                </label>
                <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  <span>{t('phone')}</span>
                  <Input
                    value={form.phone}
                    onChange={(event) => set('phone', event.target.value)}
                    className={inputClass}
                    required
                  />
                </label>
                <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground sm:col-span-2">
                  <span>{t('email')}</span>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(event) => set('email', event.target.value)}
                    className={inputClass}
                    required
                  />
                </label>
                <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  <span>{t('instagram')}</span>
                  <Input
                    value={form.instagram}
                    onChange={(event) => set('instagram', event.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  <span>{t('facebook')}</span>
                  <Input
                    value={form.facebook}
                    onChange={(event) => set('facebook', event.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  <span>{t('tiktok')}</span>
                  <Input
                    value={form.tiktok}
                    onChange={(event) => set('tiktok', event.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3" />
                    {t('addressFr')}
                  </span>
                  <Input
                    value={form.addressFr}
                    onChange={(event) => set('addressFr', event.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground sm:col-span-2">
                  <span>{t('addressAr')}</span>
                  <Input
                    dir="rtl"
                    value={form.addressAr}
                    onChange={(event) => set('addressAr', event.target.value)}
                    className={inputClass}
                  />
                </label>
              </div>
            </AdminPanel>

            <AdminPanel>
              <PanelHeader title={t('hoursTitle')} subtitle={t('hoursDesc')} />
              <div className="space-y-2 p-4">
                {form.hours.map((entry, index) => (
                  <div
                    key={index}
                    className="grid gap-2 rounded-lg border border-border bg-surface p-2 sm:grid-cols-[1fr_1fr_1fr]"
                  >
                    <label className="block space-y-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                      <span>{t('daysFr')}</span>
                      <Input
                        value={entry.days.fr}
                        onChange={(event) =>
                          set(
                            'hours',
                            form.hours.map((item, itemIndex) =>
                              itemIndex === index
                                ? {...item, days: {...item.days, fr: event.target.value}}
                                : item
                            )
                          )
                        }
                        className="h-8 text-xs"
                      />
                    </label>
                    <label className="block space-y-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                      <span>{t('daysAr')}</span>
                      <Input
                        dir="rtl"
                        value={entry.days.ar}
                        onChange={(event) =>
                          set(
                            'hours',
                            form.hours.map((item, itemIndex) =>
                              itemIndex === index
                                ? {...item, days: {...item.days, ar: event.target.value}}
                                : item
                            )
                          )
                        }
                        className="h-8 text-xs"
                      />
                    </label>
                    <label className="block space-y-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock3 className="size-3" />
                        {t('hours')}
                      </span>
                      <div className="flex gap-1">
                        <Input
                          value={entry.hours.fr}
                          onChange={(event) =>
                            set(
                              'hours',
                              form.hours.map((item, itemIndex) =>
                                itemIndex === index
                                  ? {
                                      ...item,
                                      hours: {
                                        fr: event.target.value,
                                        ar: event.target.value
                                      }
                                    }
                                  : item
                              )
                            )
                          }
                          className="h-8 text-xs"
                        />
                      </div>
                    </label>
                  </div>
                ))}
                <p className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <TimerReset className="size-3" />
                  {t('hoursHint')}
                </p>
              </div>
            </AdminPanel>

            <AdminPanel>
              <PanelHeader title={t('ratesTitle')} subtitle={t('ratesDesc')} />
              <div className="grid grid-cols-2 gap-3 p-4">
                {rateKeys.map(([key, label]) => (
                  <label
                    key={key}
                    className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground"
                  >
                    <span className="flex items-center gap-1">
                      <Wallet className="size-3" />
                      {label}
                    </span>
                    <Input
                      type="number"
                      min={0}
                      value={form.rates[key]}
                      onChange={(event) =>
                        set('rates', {
                          ...form.rates,
                          [key]: Number(event.target.value) || 0
                        })
                      }
                      className={inputClass}
                    />
                  </label>
                ))}
                <p className="col-span-2 rounded-lg border border-border bg-surface px-3 py-2 text-[10px] text-muted-foreground">
                  {t('ratesHint')}
                </p>
              </div>
            </AdminPanel>

            <AdminPanel>
              <PanelHeader title={t('sessionsTitle')} subtitle={t('sessionsDesc')} />
              <div className="space-y-2 p-4">
                {form.singleSessions.map((sessionItem, index) => (
                  <div
                    key={sessionItem.id}
                    className="grid items-end gap-2 rounded-lg border border-border bg-surface p-2 sm:grid-cols-[1fr_1fr_90px]"
                  >
                    <label className="block space-y-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                      <span>{t('nameFr')}</span>
                      <Input
                        value={sessionItem.name.fr}
                        onChange={(event) =>
                          set(
                            'singleSessions',
                            form.singleSessions.map((item, itemIndex) =>
                              itemIndex === index
                                ? {...item, name: {...item.name, fr: event.target.value}}
                                : item
                            )
                          )
                        }
                        className="h-8 text-xs"
                      />
                    </label>
                    <label className="block space-y-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                      <span>{t('nameAr')}</span>
                      <Input
                        dir="rtl"
                        value={sessionItem.name.ar}
                        onChange={(event) =>
                          set(
                            'singleSessions',
                            form.singleSessions.map((item, itemIndex) =>
                              itemIndex === index
                                ? {...item, name: {...item.name, ar: event.target.value}}
                                : item
                            )
                          )
                        }
                        className="h-8 text-xs"
                      />
                    </label>
                    <label className="block space-y-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                      <span>{t('price')}</span>
                      <Input
                        type="number"
                        min={0}
                        value={sessionItem.price}
                        onChange={(event) =>
                          set(
                            'singleSessions',
                            form.singleSessions.map((item, itemIndex) =>
                              itemIndex === index
                                ? {...item, price: Number(event.target.value) || 0}
                                : item
                            )
                          )
                        }
                        className="h-8 text-xs"
                      />
                    </label>
                  </div>
                ))}
              </div>
            </AdminPanel>
          </div>

          <AdminPanel>
            <PanelHeader title={t('preferencesTitle')} subtitle={t('preferencesDesc')} />
            <div className="grid gap-3 p-4 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3 py-2.5">
                <div>
                  <p className="text-xs font-semibold">{t('cashOnly')}</p>
                  <p className="text-[10px] text-muted-foreground">{t('cashOnlyDesc')}</p>
                </div>
                <Switch
                  checked={form.cashOnly}
                  onCheckedChange={(checked) => set('cashOnly', checked)}
                />
              </div>
              <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3 py-2.5">
                <div>
                  <p className="text-xs font-semibold">{t('demoMode')}</p>
                  <p className="text-[10px] text-muted-foreground">{t('demoModeDesc')}</p>
                </div>
                <Switch
                  checked={form.demoMode}
                  onCheckedChange={(checked) => set('demoMode', checked)}
                />
              </div>
            </div>
          </AdminPanel>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button type="submit" disabled={busy} data-testid="settings-save">
              <Save />
              {busy ? t('saving') : t('save')}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="text-destructive"
              onClick={() => setResetOpen(true)}
            >
              <RotateCcw />
              {t('reset')}
            </Button>
          </div>
        </form>
      )}

      <AdminPanel className="border-destructive/30">
        <PanelHeader
          title={t('dangerTitle')}
          subtitle={t('dangerDesc')}
          action={<Badge variant="destructive">{t('danger')}</Badge>}
        />
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="max-w-xl text-xs text-muted-foreground">{t('dangerText')}</p>
          <Button
            type="button"
            variant="destructive"
            onClick={() => setResetOpen(true)}
          >
            <RotateCcw />
            {t('resetDemo')}
          </Button>
        </div>
      </AdminPanel>

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent className="max-w-sm">
          <DialogTitle className="font-display text-2xl font-extrabold uppercase">
            {t('resetTitle')}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {t('resetDesc')}
          </DialogDescription>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setResetOpen(false)} disabled={busy}>
              {t('cancel')}
            </Button>
            <Button
              variant="destructive"
              onClick={() => void reset()}
              disabled={busy}
              data-testid="settings-reset-confirm"
            >
              {t('resetConfirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

