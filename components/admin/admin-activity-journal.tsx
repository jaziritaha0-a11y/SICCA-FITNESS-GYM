'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Calendar} from 'lucide-react';
import {Input} from '@/components/ui/input';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@/components/ui/table';
import {Badge} from '@/components/ui/badge';
import {formatDate} from '@/lib/booking';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {AdminPanel, PanelHeader} from './admin-panel';
import {buildActivityJournal} from '@/lib/admin/actions';

const actionTranslationKeys: Record<'login' | 'validate' | 'price_change' | 'stock_movement' | 'create' | 'update' | 'delete', 'actionLogin' | 'actionValidate' | 'actionPriceChange' | 'actionStockMovement' | 'actionCreate' | 'actionUpdate' | 'actionDelete'> = {
  login: 'actionLogin',
  validate: 'actionValidate',
  price_change: 'actionPriceChange',
  stock_movement: 'actionStockMovement',
  create: 'actionCreate',
  update: 'actionUpdate',
  delete: 'actionDelete'
};

const userTranslationKeys: Record<'Admin' | 'Coach' | 'System', 'userAdmin' | 'userCoach' | 'userSystem'> = {
  Admin: 'userAdmin',
  Coach: 'userCoach',
  System: 'userSystem'
};

export function AdminActivityJournal() {
  const t = useTranslations('admin');
  const tNav = useTranslations('admin.nav');
  const tJournal = useTranslations('admin.activityJournal');
  const data = useDemoData();
  const locale = useLocale();
  const [search, setSearch] = useState('');
  const [filterUser, setFilterUser] = useState('all');
  const [filterAction, setFilterAction] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  const [entries] = useState(() => buildActivityJournal(data));

  const users = ['Admin', 'Coach', 'System'];
  const actions = [
    {value: 'login', label: tJournal('actionLogin')},
    {value: 'validate', label: tJournal('actionValidate')},
    {value: 'price_change', label: tJournal('actionPriceChange')},
    {value: 'stock_movement', label: tJournal('actionStockMovement')},
    {value: 'create', label: tJournal('actionCreate')},
    {value: 'update', label: tJournal('actionUpdate')},
    {value: 'delete', label: tJournal('actionDelete')}
  ];

  const filteredEntries = entries
    .filter((entry) => {
      if (search && !entry.target.toLowerCase().includes(search.toLowerCase()) &&
          !entry.details.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterUser !== 'all' && entry.user !== filterUser) return false;
      if (filterAction !== 'all' && entry.action !== filterAction) return false;
      if (filterDate && !entry.at.startsWith(filterDate)) return false;
      return true;
    });

  return (
    <AdminPanel>
      <PanelHeader title={tNav('activityJournal')} subtitle={tJournal('description')} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <Input
          placeholder={t('shell.searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <div className="flex items-center gap-2">
          <Select value={filterUser} onValueChange={(value) => setFilterUser(value)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder={tJournal('filterUser')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tJournal('allUsers')}</SelectItem>
              {users.map((user) => (
                <SelectItem key={user} value={user}>{tJournal(userTranslationKeys[user as unknown as keyof typeof userTranslationKeys])}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterAction} onValueChange={(value) => setFilterAction(value)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder={tJournal('filterAction')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tJournal('allActions')}</SelectItem>
              {actions.map((a) => (
                <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="pl-10 w-[180px]"
              placeholder={tJournal('filterDate')}
            />
          </div>
        </div>
      </div>

      <Table data-testid="activity-journal-table">
        <TableHeader>
          <TableRow>
            <TableHead className="w-[120px]">{tJournal('at')}</TableHead>
            <TableHead className="w-[100px]">{tJournal('user')}</TableHead>
            <TableHead className="w-[140px]">{tJournal('action')}</TableHead>
            <TableHead className="w-[160px]">{tJournal('target')}</TableHead>
            <TableHead>{tJournal('details')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredEntries.map((entry) => (
            <TableRow key={entry.id}>
              <TableCell className="text-sm whitespace-nowrap">{formatDate(entry.at, locale)}</TableCell>
              <TableCell>
                <Badge variant="outline">{tJournal(userTranslationKeys[entry.user as unknown as keyof typeof userTranslationKeys] ?? 'userAdmin')}</Badge>
              </TableCell>
              <TableCell>
                <Badge variant={
                  entry.action === 'validate' ? 'default' :
                  entry.action === 'stock_movement' ? 'secondary' :
                  entry.action === 'delete' ? 'destructive' :
                  'outline'
                }>
                  {actionTranslationKeys[entry.action as keyof typeof actionTranslationKeys] ? tJournal(actionTranslationKeys[entry.action as keyof typeof actionTranslationKeys]) : entry.action}
                </Badge>
              </TableCell>
              <TableCell className="font-mono text-sm">{entry.target}</TableCell>
              <TableCell className="text-sm text-muted-foreground max-w-xs truncate">{entry.details}</TableCell>
            </TableRow>
          ))}
          {filteredEntries.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                {tJournal('noEntries')}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </AdminPanel>
  );
}