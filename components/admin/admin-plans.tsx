'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {BadgePercent, Check, Crown, Pencil, Sparkles} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle
} from '@/components/ui/dialog';
import {Input} from '@/components/ui/input';
import {useToast} from '@/components/ui/toast';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {renewalQuote, updatePlanPrice} from '@/lib/admin/actions';
import type {Plan} from '@/lib/data/types';
import {formatCurrency, formatNumber} from '@/lib/utils';
import {AdminPanel, PanelHeader} from './admin-panel';

export function AdminPlans() {
  const t = useTranslations('admin.plans');
  const locale = useLocale();
  const data = useDemoData();
  const {toast} = useToast();
  const [editing, setEditing] = useState<Plan | null>(null);
  const [price, setPrice] = useState('');
  const [busy, setBusy] = useState(false);
  const key = locale === 'ar' ? 'ar' : 'fr';

  const openPrice = (plan: Plan) => {
    setEditing(plan);
    setPrice(String(plan.priceMonthly));
  };

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;
    setBusy(true);
    try {
      await updatePlanPrice(editing.id, Number(price) || editing.priceMonthly);
      toast({title: t('priceUpdated'), variant: 'success'});
      setEditing(null);
    } catch {
      toast({title: t('priceError'), variant: 'destructive'});
    } finally {
      setBusy(false);
    }
  };

  const activeMembers = data.members.filter((member) => member.status === 'active');
  const subscriberCount = (planId: string) =>
    activeMembers.filter((member) => member.planId === planId).length;
  const monthlyPotential = data.plans.reduce(
    (total, plan) => total + plan.priceMonthly * subscriberCount(plan.id),
    0
  );
  const samplePlan = data.plans[0];
  const sampleQuote = samplePlan ? renewalQuote(samplePlan, 12, 3) : null;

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

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {data.plans.map((plan, index) => {
          const count = subscriberCount(plan.id);
          return (
            <AdminPanel
              key={plan.id}
              className={
                index === 1
                  ? 'relative overflow-hidden border-primary/40 lg:-translate-y-1'
                  : 'relative overflow-hidden'
              }
            >
              {index === 1 ? (
                <div className="absolute inset-x-0 top-0 h-0.5 bg-primary" />
              ) : null}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Crown className="size-4" />
                  </span>
                  {index === 1 ? (
                    <Badge variant="default">
                      <Sparkles className="size-3" />
                      {t('popular')}
                    </Badge>
                  ) : (
                    <Badge variant="outline">{formatNumber(count, locale)}</Badge>
                  )}
                </div>
                <h2 className="mt-3 font-display text-xl font-bold uppercase">
                  {plan.name[key]}
                </h2>
                <p className="mt-1 min-h-8 text-[11px] leading-relaxed text-muted-foreground">
                  {plan.description[key]}
                </p>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="font-display text-3xl font-extrabold text-primary">
                    {formatNumber(plan.priceMonthly, locale)}
                  </span>
                  <span className="text-[10px] uppercase text-muted-foreground">DT</span>
                  <span className="text-[10px] text-muted-foreground">/ {t('month')}</span>
                </div>
                <ul className="mt-3 space-y-1.5">
                  {plan.features[key].slice(0, 3).map((feature) => (
                    <li key={feature} className="flex items-start gap-1.5 text-[11px]">
                      <Check className="mt-0.5 size-3 shrink-0 text-success" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-4 w-full"
                  onClick={() => openPrice(plan)}
                  data-testid={`plan-price-${plan.id}`}
                >
                  <Pencil />
                  {t('editPrice')}
                </Button>
              </div>
            </AdminPanel>
          );
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <AdminPanel className="xl:col-span-7">
          <PanelHeader title={t('revenueTitle')} subtitle={t('revenueDesc')} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="border-b border-border/70 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                  <th className="px-4 py-2.5 text-start font-semibold">{t('plan')}</th>
                  <th className="px-3 py-2.5 text-start font-semibold">{t('members')}</th>
                  <th className="px-3 py-2.5 text-start font-semibold">{t('monthly')}</th>
                  <th className="px-4 py-2.5 text-end font-semibold">{t('potential')}</th>
                </tr>
              </thead>
              <tbody>
                {data.plans.map((plan) => {
                  const count = subscriberCount(plan.id);
                  return (
                    <tr key={plan.id} className="border-b border-border/50 last:border-0">
                      <td className="px-4 py-2.5 text-xs font-semibold">{plan.name[key]}</td>
                      <td className="px-3 py-2.5 text-xs text-muted-foreground">
                        {formatNumber(count, locale)}
                      </td>
                      <td className="px-3 py-2.5 text-xs">{formatCurrency(plan.priceMonthly, locale)}</td>
                      <td className="px-4 py-2.5 text-end text-xs font-semibold">
                        {formatCurrency(plan.priceMonthly * count, locale)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-border/70 px-4 py-3">
            <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              {t('totalPotential')}
            </span>
            <span className="font-display text-xl font-extrabold text-primary">
              {formatCurrency(monthlyPotential, locale)}
            </span>
          </div>
        </AdminPanel>

        <AdminPanel className="xl:col-span-5">
          <PanelHeader title={t('logicTitle')} subtitle={t('logicDesc')} />
          <div className="space-y-3 p-4">
            <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <BadgePercent className="size-4" />
              </span>
              <div>
                <p className="text-xs font-semibold">{t('durationDiscounts')}</p>
                <p className="text-[10px] text-muted-foreground">{t('durationRules')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <BadgePercent className="size-4" />
              </span>
              <div>
                <p className="text-xs font-semibold">{t('familyDiscounts')}</p>
                <p className="text-[10px] text-muted-foreground">{t('familyRules')}</p>
              </div>
            </div>
            {samplePlan && sampleQuote ? (
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-3">
                <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                  {t('example')}
                </p>
                <p className="mt-1 text-xs">
                  {samplePlan.name[key]} · 12 {t('months')} · 3 {t('people')}
                </p>
                <p className="mt-2 font-display text-2xl font-extrabold text-primary">
                  {formatCurrency(sampleQuote.total, locale)}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {formatCurrency(sampleQuote.monthly, locale)} / {t('month')}
                </p>
              </div>
            ) : null}
          </div>
        </AdminPanel>
      </div>

      <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-w-sm">
          <DialogTitle className="font-display text-2xl font-extrabold uppercase">
            {t('editTitle')}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {editing?.name[key]} · {t('editDesc')}
          </DialogDescription>
          <form onSubmit={save} className="mt-4 space-y-3">
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('monthlyPrice')}</span>
              <Input
                data-testid="plan-price-input"
                type="number"
                min={0}
                max={500}
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                className="h-10"
                required
              />
            </label>
            <Button type="submit" className="w-full" disabled={busy} data-testid="plan-price-save">
              {busy ? t('saving') : t('save')}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

