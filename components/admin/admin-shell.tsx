'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {
  BadgePercent,
  CalendarCheck,
  Dumbbell,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  Settings2,
  ShoppingBag,
  Truck,
  Trophy,
  UserCog,
  Users,
  Wallet,
  X
} from 'lucide-react';
import {UserAvatar} from '@/components/ui/avatar';
import {useToast} from '@/components/ui/toast';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {cn} from '@/lib/utils';
import {clearAdminSession} from '@/lib/admin/session';
import type {AdminSession} from '@/lib/admin/session';
import type {AdminModule} from '@/lib/admin/types';
import {resetDemoData} from '@/lib/admin/actions';
import {AdminTopbar} from './admin-topbar';
import {AdminOverview} from './admin-overview';
import {AdminCoachOverview} from './admin-coach-overview';
import {AdminMembers} from './admin-members';
import {AdminPlans} from './admin-plans';
import {AdminShop} from './admin-shop';
import {AdminBookings} from './admin-bookings';
import {AdminSpaces} from './admin-spaces';
import {AdminCoaches} from './admin-coaches';
import {AdminChallenges} from './admin-challenges';
import {AdminQuestions} from './admin-questions';
import {AdminSettings} from './admin-settings';
import {AdminPurchases} from './admin-purchases';
import {AdminExpenses} from './admin-expenses';
import {AdminProfit} from './admin-profit';
import {AdminReceipts} from './admin-receipts';
import {AdminActivityJournal} from './admin-activity-journal';
import {AdminExports} from './admin-exports';
import {useRouter} from '@/i18n/navigation';

const icons = {
  overview: LayoutDashboard,
  members: Users,
  plans: BadgePercent,
  shop: ShoppingBag,
  bookings: CalendarCheck,
  spaces: Dumbbell,
  coaches: UserCog,
  challenges: Trophy,
  questions: MessageSquareText,
  settings: Settings2,
  purchases: Truck,
  expenses: Wallet,
  profit: FileSpreadsheet,
  receipts: Receipt,
  activityJournal: MessageSquareText,
  exports: FileSpreadsheet
} as const;

const adminModules: AdminModule[] = [
  'overview',
  'members',
  'plans',
  'shop',
  'bookings',
  'spaces',
  'coaches',
  'challenges',
  'questions',
  'purchases',
  'expenses',
  'profit',
  'receipts',
  'activityJournal',
  'exports',
  'settings'
];

const coachModules: AdminModule[] = [
  'overview',
  'bookings',
  'members',
  'challenges',
  'questions'
];

function navKey(module: AdminModule, role: AdminSession['role']) {
  if (role === 'coach') {
    if (module === 'overview') return 'coachOverview';
    if (module === 'bookings') return 'planning';
    if (module === 'members') return 'athletes';
  }
  return module;
}

function SidebarContent({
  collapsed,
  active,
  session,
  onNavigate,
  onCollapse,
  onMobileClose
}: {
  collapsed: boolean;
  active: AdminModule;
  session: AdminSession;
  onNavigate: (module: AdminModule) => void;
  onCollapse?: () => void;
  onMobileClose?: () => void;
}) {
  const t = useTranslations('admin');
  const tNav = useTranslations('admin.nav');
  const router = useRouter();
  const modules = session.role === 'admin' ? adminModules : coachModules;

  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          'flex h-16 items-center border-b border-border/70',
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        )}
      >
        <button
          type="button"
          onClick={() => onNavigate('overview')}
          className="flex items-center gap-2.5 overflow-hidden text-start"
          aria-label="SICCA FITNESS"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 font-display text-sm font-extrabold text-primary">
            S
          </span>
          {!collapsed ? (
            <span className="leading-none">
              <span className="block font-display text-base font-extrabold tracking-[0.14em]">
                SICCA
              </span>
              <span className="mt-0.5 block text-[8px] font-semibold tracking-[0.3em] text-primary">
                FITNESS
              </span>
            </span>
          ) : null}
        </button>
        {!collapsed && onMobileClose ? (
          <button
            type="button"
            onClick={onMobileClose}
            className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:text-foreground lg:hidden"
            aria-label={t('shell.closeMenu')}
          >
            <X className="size-4" />
          </button>
        ) : null}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-4">
        {modules.map((module) => {
          const Icon = icons[module];
          const selected = active === module;
          const label = tNav(navKey(module, session.role));
          return (
            <button
              key={module}
              type="button"
              onClick={() => onNavigate(module)}
              data-testid={`admin-nav-${module}`}
              aria-current={selected ? 'page' : undefined}
              title={collapsed ? label : undefined}
              className={cn(
                'group flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors',
                collapsed && 'justify-center px-0',
                selected
                  ? 'bg-primary/10 font-semibold text-primary'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )}
            >
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-md border',
                  selected
                    ? 'border-primary/30 bg-primary/10'
                    : 'border-transparent bg-transparent group-hover:border-border'
                )}
              >
                <Icon className="size-4" />
              </span>
              {!collapsed ? <span className="truncate">{label}</span> : null}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-border/70 p-2.5">
        {!collapsed ? (
          <div className="mb-2 rounded-lg border border-border bg-surface px-3 py-2">
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              <span className="size-1.5 rounded-full bg-primary" />
              {t('shell.demo')}
            </p>
          </div>
        ) : null}
        <div
          className={cn(
            'flex items-center gap-2 rounded-lg p-1.5',
            collapsed ? 'justify-center' : 'bg-surface'
          )}
        >
          <UserAvatar size="sm" />
          {!collapsed ? (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold">{session.name}</p>
                <p className="truncate text-[10px] text-muted-foreground">
                  {t(session.role === 'admin' ? 'shell.roleAdmin' : 'shell.roleCoach')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  clearAdminSession();
                  router.push('/admin/login');
                  router.refresh();
                }}
                className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                aria-label={t('shell.logout')}
                title={t('shell.logout')}
              >
                <LogOut className="flip-rtl size-3.5" />
              </button>
            </>
          ) : null}
        </div>
        {onCollapse ? (
          <button
            type="button"
            onClick={onCollapse}
            className={cn(
              'mt-2 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground',
              collapsed && 'justify-center px-0'
            )}
            title={collapsed ? t('shell.expand') : t('shell.collapse')}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <>
                <PanelLeftClose className="size-4" />
                <span>{t('shell.collapse')}</span>
              </>
            )}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function AdminShell({session}: {session: AdminSession}) {
  const t = useTranslations('admin');
  const {toast} = useToast();
  const data = useDemoData();
  const [active, setActive] = useState<AdminModule>('overview');
  const [initialQuery, setInitialQuery] = useState('');
  const [focusNonce, setFocusNonce] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navigate = (module: AdminModule, query?: string) => {
    if (session.role === 'coach' && !coachModules.includes(module)) return;
    setActive(module);
    setInitialQuery(query ?? '');
    setFocusNonce((value) => value + 1);
    setDrawerOpen(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const reset = async () => {
    await resetDemoData();
    toast({title: t('shell.resetDone'), variant: 'success'});
  };

  const moduleKey = `${active}-${focusNonce}`;
  const content = (() => {
    if (active === 'overview') {
      return session.role === 'coach' ? (
        <AdminCoachOverview session={session} key={moduleKey} />
      ) : (
        <AdminOverview key={moduleKey} onNavigate={navigate} />
      );
    }
    if (active === 'members') return <AdminMembers session={session} initialQuery={initialQuery} key={moduleKey} />;
    if (active === 'plans') return <AdminPlans key={moduleKey} />;
    if (active === 'shop') return <AdminShop key={moduleKey} />;
    if (active === 'bookings') return <AdminBookings session={session} key={moduleKey} />;
    if (active === 'spaces') return <AdminSpaces key={moduleKey} />;
    if (active === 'coaches') return <AdminCoaches key={moduleKey} />;
    if (active === 'challenges') return <AdminChallenges session={session} key={moduleKey} />;
    if (active === 'questions') return <AdminQuestions session={session} key={moduleKey} />;
    if (active === 'purchases') return <AdminPurchases key={moduleKey} />;
    if (active === 'expenses') return <AdminExpenses key={moduleKey} />;
    if (active === 'profit') return <AdminProfit key={moduleKey} />;
    if (active === 'receipts') return <AdminReceipts key={moduleKey} />;
    if (active === 'activityJournal') return <AdminActivityJournal key={moduleKey} />;
    if (active === 'exports') return <AdminExports key={moduleKey} />;
    return <AdminSettings session={session} key={moduleKey} />;
  })();

  return (
    <div className="min-h-screen bg-[#0A0A0B]">
      <aside
        className={cn(
          'fixed inset-y-0 start-0 z-40 hidden border-e border-border/70 bg-[#0C0C0E] transition-[width] duration-200 lg:block',
          collapsed ? 'w-[76px]' : 'w-[248px]'
        )}
      >
        <SidebarContent
          collapsed={collapsed}
          active={active}
          session={session}
          onNavigate={navigate}
          onCollapse={() => setCollapsed((value) => !value)}
        />
      </aside>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
            aria-label={t('shell.closeMenu')}
          />
          <aside className="absolute inset-y-0 start-0 w-[min(86vw,280px)] border-e border-border bg-[#0C0C0E] shadow-panel">
            <SidebarContent
              collapsed={false}
              active={active}
              session={session}
              onNavigate={navigate}
              onMobileClose={() => setDrawerOpen(false)}
            />
          </aside>
        </div>
      ) : null}

      <div
        className={cn(
          'transition-[padding] duration-200',
          collapsed ? 'lg:ps-[76px]' : 'lg:ps-[248px]'
        )}
      >
        <AdminTopbar
          data={data}
          session={session}
          onNavigate={navigate}
          onMenu={() => setDrawerOpen(true)}
          onReset={reset}
        />
        <main className="px-3 py-4 sm:px-5 sm:py-6 lg:px-7">{content}</main>
      </div>
    </div>
  );
}
