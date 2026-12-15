'use client';

import {useEffect, useMemo, useRef, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {
  Bell,
  Menu,
  RotateCcw,
  Search,
  ShieldCheck,
  X
} from 'lucide-react';
import {LocaleSwitcher} from '@/components/layout/locale-switcher';
import {UserAvatar} from '@/components/ui/avatar';
import {Button} from '@/components/ui/button';
import {formatDate} from '@/lib/booking';
import {cn} from '@/lib/utils';
import {buildNotifications} from '@/lib/admin/notifications';
import {searchAdmin} from '@/lib/admin/search';
import type {AdminSession} from '@/lib/admin/session';
import type {
  AdminModule,
  AdminNotification,
  AdminSearchResult
} from '@/lib/admin/types';
import type {DemoData} from '@/lib/data/types';
import {AdminPanel} from './admin-panel';

const notificationTone: Record<AdminNotification['type'], string> = {
  booking: 'bg-primary',
  stock: 'bg-warning',
  expiry: 'bg-destructive',
  question: 'bg-success'
};

export function AdminTopbar({
  data,
  session,
  onNavigate,
  onMenu,
  onReset
}: {
  data: DemoData;
  session: AdminSession;
  onNavigate: (module: AdminModule, query?: string) => void;
  onMenu: () => void;
  onReset: () => void;
}) {
  const t = useTranslations('admin');
  const tNav = useTranslations('admin.nav');
  const locale = useLocale();
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const notifications = useMemo(() => {
    const items = buildNotifications(data);
    if (session.role === 'admin') return items;
    const allowed = new Set<AdminModule>(['bookings', 'members', 'questions', 'challenges']);
    return items.filter((item) => allowed.has(item.module));
  }, [data, session.role]);
  const results = useMemo(
    () => searchAdmin(data, locale, query, session.role, session.coachId),
    [data, locale, query, session.coachId, session.role]
  );

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const selectResult = (result: AdminSearchResult) => {
    onNavigate(result.module, result.query);
    setQuery('');
    setSearchOpen(false);
  };

  const selectNotification = (notification: AdminNotification) => {
    onNavigate(notification.module);
    setNotificationsOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-[#0A0A0B]/85 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-5 lg:px-7">
        <button
          type="button"
          onClick={onMenu}
          data-testid="admin-menu"
          className="flex size-9 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:text-foreground lg:hidden"
          aria-label={t('shell.openMenu')}
        >
          <Menu className="size-4" />
        </button>

        <div ref={searchRef} className="relative min-w-0 flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            data-testid="admin-global-search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setSearchOpen(false);
            }}
            placeholder={t('shell.searchPlaceholder')}
            className="h-9 w-full rounded-lg border border-border bg-surface ps-9 pe-8 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary/70"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSearchOpen(false);
              }}
              className="absolute end-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label={t('shell.clear')}
            >
              <X className="size-3.5" />
            </button>
          ) : null}

          {searchOpen ? (
            <AdminPanel className="absolute inset-x-0 top-11 z-50 max-h-[70vh] overflow-y-auto p-1.5">
              {query.trim().length < 2 ? (
                <p className="px-3 py-4 text-xs text-muted-foreground">
                  {t('shell.searchHint')}
                </p>
              ) : results.length === 0 ? (
                <p className="px-3 py-4 text-xs text-muted-foreground">
                  {t('shell.searchEmpty', {query})}
                </p>
              ) : (
                results.map((result) => (
                  <button
                    key={`${result.module}-${result.id}`}
                    type="button"
                    onClick={() => selectResult(result)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start transition-colors hover:bg-secondary"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">
                        {result.label}
                      </span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {result.meta}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      {tNav(result.module)}
                    </span>
                  </button>
                ))
              )}
            </AdminPanel>
          ) : null}
        </div>

        <div className="ms-auto flex items-center gap-1.5 sm:gap-2">
          <LocaleSwitcher className="hidden sm:inline-flex" />

          <div ref={notificationRef} className="relative">
            <button
              type="button"
              onClick={() => setNotificationsOpen((value) => !value)}
              data-testid="admin-notifications"
              className={cn(
                'relative flex size-9 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:text-foreground',
                notificationsOpen && 'border-primary/50 text-primary'
              )}
              aria-label={t('notifications.title')}
            >
              <Bell className="size-4" />
              {notifications.length ? (
                <span className="absolute -end-1 -top-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">
                  {notifications.length}
                </span>
              ) : null}
            </button>
            {notificationsOpen ? (
              <AdminPanel className="absolute end-0 top-11 z-50 w-[min(92vw,360px)]">
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <p className="font-display text-sm font-bold uppercase tracking-wide">
                    {t('notifications.title')}
                  </p>
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                    {notifications.length}
                  </span>
                </div>
                <div className="max-h-[60vh] overflow-y-auto p-1.5">
                  {notifications.length === 0 ? (
                    <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                      {t('notifications.empty')}
                    </p>
                  ) : (
                    notifications.map((notification) => (
                      <button
                        key={notification.id}
                        type="button"
                        onClick={() => selectNotification(notification)}
                        data-testid={`admin-notification-${notification.id}`}
                        className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-start transition-colors hover:bg-secondary"
                      >
                        <span
                          className={cn(
                            'mt-1 size-1.5 shrink-0 rounded-full',
                            notificationTone[notification.type]
                          )}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-primary">
                            {t(`notifications.${notification.type}`)}
                          </span>
                          <span className="mt-0.5 block truncate text-xs font-semibold">
                            {notification.target}
                          </span>
                          <span className="block truncate text-[10px] text-muted-foreground">
                            {notification.meta} ·{' '}
                            {formatDate(notification.at.slice(0, 10), locale)}
                          </span>
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </AdminPanel>
            ) : null}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onReset}
            className="hidden xl:inline-flex"
            title={t('shell.reset')}
          >
            <RotateCcw />
            {t('shell.reset')}
          </Button>

          <div className="mx-1 hidden h-7 w-px bg-border sm:block" />

          <div className="flex items-center gap-2">
            <UserAvatar size="sm" />
            <div className="hidden leading-tight md:block">
              <p className="max-w-32 truncate text-xs font-semibold">
                {session.name}
              </p>
              <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <ShieldCheck className="size-2.5 text-primary" />
                {t(session.role === 'admin' ? 'shell.roleAdmin' : 'shell.roleCoach')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
