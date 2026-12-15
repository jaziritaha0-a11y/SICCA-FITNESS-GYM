'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CalendarClock,
  ChevronRight,
  Clock3,
  Crown,
  Package,
  UserPlus,
  Users,
  Wallet
} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {formatDate} from '@/lib/booking';
import {formatCurrency, formatNumber, cn} from '@/lib/utils';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {
  buildAdminAnalytics,
  type AdminPeriod
} from '@/lib/admin/analytics';
import type {AdminModule} from '@/lib/admin/types';
import {AdminPanel, AdminProgress, PanelHeader} from './admin-panel';
import {AnimatedNumber} from './admin-number';
import {
  AreaTrend,
  CHART_COLORS,
  DonutChart,
  RevenueBarChart
} from './admin-charts';

const periods: AdminPeriod[] = ['7d', '30d', '6m'];

export function AdminOverview({
  onNavigate
}: {
  onNavigate?: (module: AdminModule) => void;
}) {
  const t = useTranslations('admin');
  const locale = useLocale();
  const data = useDemoData();
  const [period, setPeriod] = useState<AdminPeriod>('30d');
  const a = buildAdminAnalytics(data, period);
  const key = locale === 'ar' ? 'ar' : 'fr';
  const positive = a.revenueChange >= 0;
  const periodLabel =
    period === '7d'
      ? t('overview.period7')
      : period === '30d'
        ? t('overview.period30')
        : t('overview.period6m');
  const activityChart = a.activity.map((point) => ({
    label:
      period === '6m'
        ? formatDate(`${point.key}-01`, locale, {month: 'short'})
        : period === '7d'
          ? formatDate(point.key, locale, {weekday: 'short'})
          : formatDate(point.key, locale, {day: 'numeric', month: 'short'}),
    value: point.value
  }));
  const donut = a.distribution
    .filter((item) => item.count > 0)
    .map((item) => ({label: item.name[key], value: item.count}));
  const sourceLabels: Record<string, string> = {
    subscriptions: t('overview.sourceSubscriptions'),
    shop: t('overview.sourceShop'),
    external: t('overview.sourceExternal')
  };
  const sources = a.revenueSources.map((item) => ({
    label: sourceLabels[item.key],
    value: item.value
  }));
  const sourceTotal = sources.reduce((sum, item) => sum + item.value, 0);
  const tasks = [
    {
      key: 'bookings',
      label: t('overview.taskBookings'),
      value: a.tasks.pendingBookings,
      module: 'bookings' as const,
      icon: CalendarClock
    },
    {
      key: 'orders',
      label: t('overview.taskOrders'),
      value: a.tasks.openOrders,
      module: 'shop' as const,
      icon: Package
    },
    {
      key: 'stock',
      label: t('overview.taskStock'),
      value: a.tasks.lowStock,
      module: 'shop' as const,
      icon: Package
    },
    {
      key: 'expiring',
      label: t('overview.taskExpiring'),
      value: a.tasks.expiring,
      module: 'members' as const,
      icon: Clock3
    }
  ];

  const kpis = [
    {
      key: 'revenue',
      label: t('overview.revenue'),
      icon: Wallet,
      value: a.monthlyRevenue,
      kind: 'currency' as const,
      hint: t('overview.revenueHint'),
      extra: `${positive ? '+' : ''}${a.revenueChange}%`,
      positive
    },
    {
      key: 'active',
      label: t('overview.activeMembers'),
      icon: Users,
      value: a.activeMembers,
      kind: 'number' as const,
      hint: t('overview.activeHint', {count: data.members.length})
    },
    {
      key: 'new',
      label: t('overview.newMembers'),
      icon: UserPlus,
      value: a.newMembers,
      kind: 'number' as const,
      hint: t('overview.newHint')
    },
    {
      key: 'expiring',
      label: t('overview.expiring'),
      icon: Clock3,
      value: a.expiringSoon,
      kind: 'number' as const,
      hint: t('overview.expiringHint')
    },
    {
      key: 'attendance',
      label: t('overview.attendance'),
      icon: Activity,
      value: a.averageAttendance,
      kind: 'number' as const,
      hint: t('overview.attendanceHint')
    }
  ];

  return (
    <div className="space-y-4" data-testid="admin-overview-panel">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-primary">
            {t('overview.eyebrow')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
            {t('overview.title')}
          </h1>
          <p className="mt-1 max-w-2xl text-xs text-muted-foreground sm:text-sm">
            {t('overview.description')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="hidden sm:inline-flex">
            {t('shell.demo')}
          </Badge>
          <div className="inline-flex rounded-lg border border-border bg-surface p-1">
            {periods.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setPeriod(item)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                  period === item
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {item === '7d'
                  ? t('overview.period7')
                  : item === '30d'
                    ? t('overview.period30')
                    : t('overview.period6m')}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map((kpi) => (
          <AdminPanel
        key={kpi.key}
        className="p-4"
        data-testid={`kpi-${kpi.key}`}
      >
            <div className="flex items-start justify-between gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                <kpi.icon className="size-4" />
              </span>
              {kpi.extra ? (
                <span
                  className={cn(
                    'inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                    kpi.positive
                      ? 'bg-success/10 text-success'
                      : 'bg-destructive/10 text-destructive'
                  )}
                >
                  {kpi.positive ? (
                    <ArrowUpRight className="size-3" />
                  ) : (
                    <ArrowDownRight className="size-3" />
                  )}
                  {kpi.extra}
                </span>
              ) : null}
            </div>
            <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {kpi.label}
            </p>
            <AnimatedNumber
              value={kpi.value}
              kind={kpi.kind}
              className="mt-1 block font-display text-3xl font-extrabold leading-none tabular-nums"
              data-testid={
                kpi.key === 'revenue'
                  ? 'admin-revenue-month'
                  : kpi.key === 'active'
                    ? 'admin-active-members'
                    : `kpi-${kpi.key}-value`
              }
            />
            <p className="mt-2 truncate text-[10px] text-muted-foreground">
              {kpi.hint}
            </p>
          </AdminPanel>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <AdminPanel className="xl:col-span-4">
          <PanelHeader
            title={t('overview.planDistribution')}
            subtitle={t('overview.planDistributionDesc')}
          />
          <div className="grid gap-3 p-4 sm:grid-cols-[190px_1fr]">
            <DonutChart
              data={donut}
              centerValue={formatNumber(a.activeMembers, locale)}
              centerLabel={t('overview.membersShort')}
            />
            <div className="space-y-2">
              {a.distribution.map((item, index) => (
                <div
                  key={item.planId}
                  className="flex items-center gap-2 text-xs"
                >
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{
                      backgroundColor:
                        CHART_COLORS[index % CHART_COLORS.length]
                    }}
                  />
                  <span className="min-w-0 flex-1 truncate text-muted-foreground">
                    {item.name[key]}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatNumber(item.count, locale)}
                  </span>
                  <span className="w-16 text-end text-[10px] tabular-nums text-muted-foreground">
                    {formatCurrency(item.revenue, locale)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </AdminPanel>

        <AdminPanel className="xl:col-span-5">
          <PanelHeader
            title={t('overview.revenueSixMonths')}
            subtitle={t('overview.revenueSixMonthsDesc')}
          />
          <div className="h-[250px] px-2 pb-3 pt-4">
            <RevenueBarChart
              data={a.revenueByMonth.map((point) => ({
                label: formatDate(`${point.key}-01`, locale, {month: 'short'}),
                value: point.subscriptions + point.shop + point.services
              }))}
            />
          </div>
        </AdminPanel>

        <AdminPanel className="xl:col-span-3">
          <PanelHeader
            title={t('overview.revenueSources')}
            subtitle={t('overview.revenueSourcesDesc')}
          />
          <div className="p-4">
            <DonutChart
              data={sources}
              centerValue={formatCurrency(sourceTotal, locale)}
              centerLabel={t('overview.revenue')}
              height={170}
            />
            <div className="mt-2 space-y-2">
              {sources.map((source, index) => (
                <div
                  key={source.label}
                  className="flex items-center gap-2 text-xs"
                >
                  <span
                    className="size-2 rounded-full"
                    style={{
                      backgroundColor:
                        CHART_COLORS[index % CHART_COLORS.length]
                    }}
                  />
                  <span className="flex-1 truncate text-muted-foreground">
                    {source.label}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(source.value, locale)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </AdminPanel>

        <AdminPanel className="xl:col-span-8">
          <PanelHeader
            title={t('overview.weeklyAttendance')}
            subtitle={`${t('overview.weeklyAttendanceDesc')} · ${periodLabel}`}
            action={
              <Badge variant="outline">
                {formatNumber(a.averageAttendance, locale)} / {t('overview.day')}
              </Badge>
            }
          />
          <div className="h-[250px] px-2 pb-3 pt-4">
            <AreaTrend data={activityChart} />
          </div>
        </AdminPanel>

        <AdminPanel className="xl:col-span-4">
          <PanelHeader title={t('overview.topPlan')} />
          {a.topPlan ? (
            <div className="relative overflow-hidden p-5">
              <div
                className="absolute -end-12 -top-12 size-32 rounded-full bg-primary/15 blur-3xl"
                aria-hidden
              />
              <div className="relative">
                <span className="flex size-10 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                  <Crown className="size-5" />
                </span>
                <p
                  data-testid="admin-profitable-plan"
                  className="mt-4 font-display text-2xl font-extrabold uppercase leading-tight"
                >
                  {a.topPlan.name[key]}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatNumber(a.topPlan.count, locale)}{' '}
                  {t('overview.membersShort')}
                </p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                      {t('overview.topPlanRevenue')}
                    </p>
                    <p className="mt-1 font-display text-xl font-extrabold text-primary">
                      {formatCurrency(a.topPlan.revenue, locale)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                      {t('overview.topPlanShare')}
                    </p>
                    <p className="mt-1 font-display text-xl font-extrabold">
                      {Math.round(
                        (a.topPlan.revenue / Math.max(1, a.totalSubscriptionValue)) * 100
                      )}
                      %
                    </p>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                    <span>{t('overview.topPlanTrend')}</span>
                    <span
                      className={cn(
                        'font-semibold',
                        a.topPlanTrend >= 0 ? 'text-success' : 'text-destructive'
                      )}
                    >
                      {a.topPlanTrend >= 0 ? '+' : ''}
                      {a.topPlanTrend}%
                    </span>
                  </div>
                  <div className="mt-1.5">
                    <AdminProgress
                      value={Math.min(
                        100,
                        (a.topPlan.revenue / Math.max(1, a.totalSubscriptionValue)) * 100
                      )}
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </AdminPanel>

        <AdminPanel className="xl:col-span-12">
          <PanelHeader
            title={t('overview.todayTasks')}
            subtitle={t('overview.todayTasksDesc')}
            action={
              <Badge variant="outline">
                {tasks.reduce((sum, task) => sum + task.value, 0)}
              </Badge>
            }
          />
          <div className="grid gap-2 p-3 sm:grid-cols-2 xl:grid-cols-4">
            {tasks.map((task) => (
              <div
                key={task.key}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface px-3 py-3"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <task.icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold">{task.label}</p>
                  <p className="font-display text-xl font-extrabold leading-none text-primary">
                    {formatNumber(task.value, locale)}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="px-2"
                  onClick={() => onNavigate?.(task.module)}
                  aria-label={`${t('overview.handle')} ${task.label}`}
                >
                  <ChevronRight className="flip-rtl" />
                </Button>
              </div>
            ))}
          </div>
        </AdminPanel>
      </div>
    </div>
  );
}
