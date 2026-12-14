'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Button} from '@/components/ui/button';
import {
  DialogDescription,
  DialogTitle
} from '@/components/ui/dialog';
import {Input} from '@/components/ui/input';
import {Sheet, SheetContent} from '@/components/ui/sheet';
import {useToast} from '@/components/ui/toast';
import {renewalQuote, saveMember} from '@/lib/admin/actions';
import {DEMO_TODAY_ISO} from '@/lib/data/seed';
import type {Member, Plan} from '@/lib/data/types';
import {formatCurrency, cn} from '@/lib/utils';

const inputClass =
  'h-9 rounded-lg border-border bg-surface px-3 text-sm focus-visible:ring-primary/30';
const selectClass =
  'h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-sm text-foreground outline-none focus:border-primary';

interface FormState {
  fullName: string;
  gender: Member['gender'];
  age: string;
  phone: string;
  email: string;
  planId: string;
  startDate: string;
  durationMonths: string;
  familySize: string;
  status: Member['status'];
  notes: string;
}

function initialState(member: Member | null, plans: Plan[]): FormState {
  return {
    fullName: member?.fullName ?? '',
    gender: member?.gender ?? 'male',
    age: member ? String(member.age) : '25',
    phone: member?.phone ?? '',
    email: member?.email ?? '',
    planId: member?.planId ?? plans[0]?.id ?? '',
    startDate: member?.startDate ?? DEMO_TODAY_ISO,
    durationMonths: String(member?.durationMonths ?? 1),
    familySize: String(member?.familySize ?? 1),
    status: member?.status ?? 'active',
    notes: member?.notes ?? ''
  };
}

export function AdminMemberPanel({
  open,
  onOpenChange,
  member,
  plans
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member: Member | null;
  plans: Plan[];
}) {
  const t = useTranslations('admin.members');
  const locale = useLocale();
  const tStatus = useTranslations('status');
  const {toast} = useToast();
  const [form, setForm] = useState<FormState>(() => initialState(member, plans));
  const [busy, setBusy] = useState(false);


  const plan = plans.find((item) => item.id === form.planId) ?? plans[0];
  const months = ([1, 3, 12].includes(Number(form.durationMonths))
    ? Number(form.durationMonths)
    : 1) as 1 | 3 | 12;
  const familySize = Math.max(1, Number(form.familySize) || 1);
  const quote = plan
    ? renewalQuote(plan, months, familySize)
    : {subtotal: 0, durationDiscount: 0, familyDiscount: 0, total: 0, monthly: 0, endDate: ''};

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({...current, [key]: value}));

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    try {
      await saveMember({
        id: member?.id,
        fullName: form.fullName,
        gender: form.gender,
        age: Number(form.age) || 18,
        phone: form.phone,
        email: form.email,
        planId: form.planId,
        startDate: form.startDate,
        durationMonths: months,
        familySize,
        status: form.status,
        notes: form.notes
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
      <SheetContent className="w-[min(94vw,460px)] overflow-y-auto">
        <DialogTitle className="pe-8 font-display text-2xl font-extrabold uppercase tracking-wide">
          {member ? t('editTitle') : t('addTitle')}
        </DialogTitle>
        <DialogDescription className="mt-1 text-xs text-muted-foreground">
          {t('formDesc')}
        </DialogDescription>
        <form onSubmit={submit} className="mt-5 space-y-3.5">
          <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <span>{t('fullName')}</span>
            <Input
              data-testid="member-name"
              value={form.fullName}
              onChange={(event) => set('fullName', event.target.value)}
              className={inputClass}
              required
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('phone')}</span>
              <Input
                data-testid="member-phone"
                value={form.phone}
                onChange={(event) => set('phone', event.target.value)}
                className={inputClass}
                required
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('age')}</span>
              <Input
                type="number"
                min={17}
                max={80}
                value={form.age}
                onChange={(event) => set('age', event.target.value)}
                className={inputClass}
              />
            </label>
          </div>
          <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <span>{t('email')}</span>
            <Input
              type="email"
              value={form.email}
              onChange={(event) => set('email', event.target.value)}
              className={inputClass}
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('gender')}</span>
              <select
                value={form.gender}
                onChange={(event) => set('gender', event.target.value as Member['gender'])}
                className={selectClass}
              >
                <option value="male">{t('male')}</option>
                <option value="female">{t('female')}</option>
              </select>
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('statusLabel')}</span>
              <select
                value={form.status}
                onChange={(event) => set('status', event.target.value as Member['status'])}
                className={selectClass}
              >
                <option value="active">{tStatus('active')}</option>
                <option value="paused">{t('paused')}</option>
                <option value="expired">{t('expired')}</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <span>{t('plan')}</span>
            <select
              data-testid="member-plan"
              value={form.planId}
              onChange={(event) => set('planId', event.target.value)}
              className={selectClass}
            >
              {plans.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name.fr} · {item.priceMonthly} DT
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('startDate')}</span>
              <input
                type="date"
                value={form.startDate}
                onChange={(event) => set('startDate', event.target.value)}
                className={cn(selectClass, 'px-2')}
                required
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('duration')}</span>
              <select
                data-testid="member-duration"
                value={form.durationMonths}
                onChange={(event) => set('durationMonths', event.target.value)}
                className={selectClass}
              >
                <option value="1">{t('months1')}</option>
                <option value="3">{t('months3')}</option>
                <option value="12">{t('months12')}</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <span>{t('family')}</span>
            <Input
              type="number"
              min={1}
              max={6}
              value={form.familySize}
              onChange={(event) => set('familySize', event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <span>{t('notes')}</span>
            <textarea
              value={form.notes}
              onChange={(event) => set('notes', event.target.value)}
              className="min-h-20 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </label>

          <div className="rounded-xl border border-primary/20 bg-primary/5 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{t('subtotal')}</span>
              <span>{formatCurrency(quote.subtotal, locale)}</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-success">
              <span>{t('durationDiscount')}</span>
              <span>-{formatCurrency(quote.durationDiscount, locale)}</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-success">
              <span>{t('familyDiscount')}</span>
              <span>-{formatCurrency(quote.familyDiscount, locale)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-border/60 pt-2">
              <span className="text-xs font-semibold">{t('total')}</span>
              <span className="font-display text-xl font-extrabold text-primary">
                {formatCurrency(quote.total, locale)}
              </span>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={busy} data-testid="member-save">
            {busy ? t('saving') : t('save')}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}


