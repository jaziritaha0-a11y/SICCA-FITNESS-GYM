'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Pencil,
  Plus,
  RefreshCw,
  Search
} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {UserAvatar} from '@/components/ui/avatar';
import {useToast} from '@/components/ui/toast';
import {formatDate} from '@/lib/booking';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {cn, formatCurrency, formatNumber} from '@/lib/utils';
import {daysBetween, demoToday, dateOnly} from '@/lib/admin/analytics';
import {
  exportMembersCsv,
  renewalQuote,
  renewMember
} from '@/lib/admin/actions';
import type {AdminSession} from '@/lib/admin/session';
import type {Member} from '@/lib/data/types';
import {AdminEmpty, AdminPanel, PanelHeader} from './admin-panel';
import {AdminMemberPanel} from './admin-member-panel';

const statusVariant = {
  active: 'success',
  paused: 'warning',
  expired: 'destructive'
} as const;

export function AdminMembers({
  session,
  initialQuery = ''
}: {
  session: AdminSession;
  initialQuery?: string;
}) {
  const t = useTranslations('admin.members');
  const tStatus = useTranslations('status');
  const locale = useLocale();
  const data = useDemoData();
  const {toast} = useToast();
  const [query, setQuery] = useState(initialQuery);
  const [planId, setPlanId] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('recent');
  const [page, setPage] = useState(0);
  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const readOnly = session.role === 'coach';
  const coachAthleteIds = readOnly
    ? new Set(
        data.bookings
          .filter((booking) => booking.coachId === session.coachId)
          .map((booking) => booking.memberId)
      )
    : null;
  const today = dateOnly(demoToday());
  const pageSize = 8;

  const members = data.members
    .filter((member) => {
      if (coachAthleteIds && !coachAthleteIds.has(member.id)) return false;
      if (planId !== 'all' && member.planId !== planId) return false;
      if (status !== 'all' && member.status !== status) return false;
      const haystack = `${member.fullName} ${member.phone} ${member.email}`.toLowerCase();
      return haystack.includes(query.trim().toLowerCase());
    })
    .sort((a, b) => {
      if (sort === 'name') return a.fullName.localeCompare(b.fullName);
      if (sort === 'end') return a.endDate.localeCompare(b.endDate);
      return b.createdAt.localeCompare(a.createdAt);
    });
  const pages = Math.max(1, Math.ceil(members.length / pageSize));
  const safePage = Math.min(page, pages - 1);
  const rows = members.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const planById = new Map(data.plans.map((plan) => [plan.id, plan]));

  const resetPage = () => setPage(0);

  const renew = async (member: Member) => {
    const plan = planById.get(member.planId);
    if (!plan) return;
    const months = ([1, 3, 12].includes(member.durationMonths)
      ? member.durationMonths
      : 1) as 1 | 3 | 12;
    const quote = renewalQuote(plan, months, member.familySize);
    setBusyId(member.id);
    try {
      await renewMember(member.id, months, member.familySize);
      toast({
        title: t('renewed'),
        description: `${member.fullName} · ${formatCurrency(quote.total, locale)}`,
        variant: 'success'
      });
    } catch {
      toast({title: t('saveError'), variant: 'destructive'});
    } finally {
      setBusyId(null);
    }
  };

  const exportCsv = () => {
    const csv = exportMembersCsv(members, data.plans);
    const blob = new Blob([`\ufeff${csv}`], {type: 'text/csv;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `sicca-membres-${today}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-primary">
            {t('eyebrow')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
            {readOnly ? t('athletesTitle') : t('title')}
          </h1>
          <p className="mt-1 max-w-2xl text-xs text-muted-foreground sm:text-sm">
            {readOnly ? t('athletesDesc') : t('description')}
          </p>
        </div>
        {!readOnly ? (
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={exportCsv}>
              <Download />
              {t('export')}
            </Button>
            <Button
              type="button"
              size="sm"
              data-testid="member-add"
              onClick={() => {
                setEditing(null);
                setPanelOpen(true);
              }}
            >
              <Plus />
              {t('add')}
            </Button>
          </div>
        ) : null}
      </div>

      <AdminPanel>
        <PanelHeader
          title={t('listTitle')}
          subtitle={t('listDesc', {count: members.length})}
          action={
            <Badge variant="outline">
              {formatNumber(data.members.length, locale)}
            </Badge>
          }
        />
        <div className="grid gap-2 border-b border-border/70 p-3 sm:grid-cols-2 xl:grid-cols-[1fr_190px_170px_190px]">
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              data-testid="member-search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                resetPage();
              }}
              placeholder={t('searchPlaceholder')}
              className="h-9 ps-9 text-sm"
            />
          </div>
          <select
            value={planId}
            onChange={(event) => {
              setPlanId(event.target.value);
              resetPage();
            }}
            className="h-9 rounded-lg border border-border bg-surface px-2.5 text-sm outline-none focus:border-primary"
          >
            <option value="all">{t('allPlans')}</option>
            {data.plans.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name[locale === 'ar' ? 'ar' : 'fr']}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              resetPage();
            }}
            className="h-9 rounded-lg border border-border bg-surface px-2.5 text-sm outline-none focus:border-primary"
          >
            <option value="all">{t('allStatuses')}</option>
            <option value="active">{tStatus('active')}</option>
            <option value="paused">{t('paused')}</option>
            <option value="expired">{t('expired')}</option>
          </select>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="h-9 rounded-lg border border-border bg-surface px-2.5 text-sm outline-none focus:border-primary"
          >
            <option value="recent">{t('sortRecent')}</option>
            <option value="name">{t('sortName')}</option>
            <option value="end">{t('sortEnd')}</option>
          </select>
        </div>

        {rows.length === 0 ? (
          <AdminEmpty label={t('noResults')} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-start text-sm">
                <thead>
                  <tr className="border-b border-border/70 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                    <th className="px-4 py-2.5 text-start font-semibold">{t('name')}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t('plan')}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t('ends')}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t('remaining')}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t('price')}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t('statusLabel')}</th>
                    <th className="px-4 py-2.5 text-end font-semibold">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((member) => {
                    const plan = planById.get(member.planId);
                    const remaining = member.endDate < today
                      ? 0
                      : daysBetween(today, member.endDate);
                    return (
                      <tr
                        key={member.id}
                        data-testid={`member-row-${member.id}`}
                        className="border-b border-border/50 transition-colors last:border-0 hover:bg-surface/60"
                      >
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <UserAvatar size="sm" />
                            <div className="min-w-0">
                              <p className="max-w-44 truncate text-xs font-semibold">
                                {member.fullName}
                              </p>
                              <p className="text-[10px] text-muted-foreground">
                                {member.phone}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-xs">
                          {plan?.name[locale === 'ar' ? 'ar' : 'fr'] ?? '—'}
                        </td>
                        <td className="px-3 py-2.5 text-xs text-muted-foreground">
                          {formatDate(member.endDate, locale)}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={cn(
                              'text-xs font-semibold tabular-nums',
                              remaining <= 7 ? 'text-warning' : 'text-foreground'
                            )}
                          >
                            {remaining} {t('days')}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-xs font-semibold">
                          {formatCurrency(member.pricePaid, locale)}
                        </td>
                        <td className="px-3 py-2.5">
                          <Badge variant={statusVariant[member.status]}>
                            {member.status === 'active'
                              ? tStatus('active')
                              : member.status === 'paused'
                                ? t('paused')
                                : t('expired')}
                          </Badge>
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex justify-end gap-1">
                            {!readOnly ? (
                              <>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setEditing(member);
                                    setPanelOpen(true);
                                  }}
                                  data-testid={`member-edit-${member.id}`}
                                  aria-label={t('edit')}
                                  title={t('edit')}
                                >
                                  <Pencil />
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  disabled={busyId === member.id}
                                  onClick={() => void renew(member)}
                                  data-testid={`member-renew-${member.id}`}
                                >
                                  <RefreshCw className={busyId === member.id ? 'animate-spin' : ''} />
                                  {t('renew')}
                                </Button>
                              </>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border/70 px-4 py-3">
              <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {t('page', {page: safePage + 1, pages})}
              </p>
              <div className="flex gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safePage === 0}
                  onClick={() => setPage((value) => Math.max(0, value - 1))}
                >
                  <ChevronLeft className="flip-rtl" />
                  {t('previous')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safePage >= pages - 1}
                  onClick={() => setPage((value) => Math.min(pages - 1, value + 1))}
                >
                  {t('next')}
                  <ChevronRight className="flip-rtl" />
                </Button>
              </div>
            </div>
          </>
        )}
      </AdminPanel>

      {!readOnly && panelOpen ? (
        <AdminMemberPanel
          key={editing?.id ?? 'new-member'}
          open
          onOpenChange={setPanelOpen}
          member={editing}
          plans={data.plans}
        />
      ) : null}
    </div>
  );
}
