'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {FileText, Loader2, Plus, TrendingUp, Wallet, X} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@/components/ui/table';
import {Badge} from '@/components/ui/badge';
import {formatCurrency} from '@/lib/utils';
import {formatDate} from '@/lib/booking';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {AdminPanel, PanelHeader} from './admin-panel';
import {AnimatedNumber} from './admin-number';
import {DonutChart, CHART_COLORS} from './admin-charts';
import {
  saveExpense,
  removeExpense
} from '@/lib/admin/actions';
import {useToast} from '@/components/ui/toast';
import type {ExpenseCategory} from '@/lib/data/types';

const categoryTranslationKeys: Record<ExpenseCategory, 'categoryRent' | 'categoryUtilities' | 'categoryPoolMaintenance' | 'categorySalaries' | 'categoryMarketing' | 'categoryOther'> = {
  rent: 'categoryRent',
  utilities: 'categoryUtilities',
  pool_maintenance: 'categoryPoolMaintenance',
  salaries: 'categorySalaries',
  marketing: 'categoryMarketing',
  other: 'categoryOther'
};

const categories: {value: ExpenseCategory; labelKey: 'categoryRent' | 'categoryUtilities' | 'categoryPoolMaintenance' | 'categorySalaries' | 'categoryMarketing' | 'categoryOther'}[] = [
  {value: 'rent', labelKey: 'categoryRent'},
  {value: 'utilities', labelKey: 'categoryUtilities'},
  {value: 'pool_maintenance', labelKey: 'categoryPoolMaintenance'},
  {value: 'salaries', labelKey: 'categorySalaries'},
  {value: 'marketing', labelKey: 'categoryMarketing'},
  {value: 'other', labelKey: 'categoryOther'}
];

export function AdminExpenses() {
  const t = useTranslations('admin');
  const tNav = useTranslations('admin.nav');
  const tExpenses = useTranslations('admin.expenses');
  const locale = useLocale();
  const {toast} = useToast();
  const data = useDemoData();
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<ExpenseCategory | 'all'>('all');
  const [filterMonth, setFilterMonth] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<typeof data.expenses[0] | null>(null);
  const [form, setForm] = useState({
    category: 'rent' as ExpenseCategory,
    amount: 0,
    date: new Date().toISOString().slice(0, 10),
    description: '',
    recurring: false,
    recurringDay: 1
  });
  const [submitting, setSubmitting] = useState(false);

  const today = new Date();
  const currentMonth = today.toISOString().slice(0, 7);
  const filteredExpenses = data.expenses
    .filter((e) => {
      if (filterCategory !== 'all' && e.category !== filterCategory) return false;
      if (filterMonth && !e.date.startsWith(filterMonth)) return false;
      return true;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const monthlyExpenses = data.expenses
    .filter((e) => e.date.startsWith(currentMonth))
    .reduce((sum, e) => sum + e.amount, 0);

  const monthlyRecurring = data.expenses
    .filter((e) => e.recurring)
    .reduce((sum, e) => sum + e.amount, 0);

  const expensesByCat = categories
    .map(({value, labelKey}) => {
      const amount = data.expenses
        .filter((e) => e.category === value && e.date.startsWith(currentMonth))
        .reduce((sum, e) => sum + e.amount, 0);
      return {labelKey, value: amount, category: value};
    })
    .filter((item) => item.value > 0);

  const donutData = expensesByCat.map((item, index) => ({
    label: tExpenses(item.labelKey),
    value: item.value,
    color: CHART_COLORS[index % CHART_COLORS.length]
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingExpense) {
        await saveExpense({...form, id: editingExpense.id});
        toast({title: tExpenses('expenseSaved'), variant: 'success'});
      } else {
        await saveExpense(form);
        toast({title: tExpenses('expenseSaved'), variant: 'success'});
      }
      setShowForm(false);
      setEditingExpense(null);
      setForm({category: 'rent', amount: 0, date: new Date().toISOString().slice(0, 10), description: '', recurring: false, recurringDay: 1});
    } catch {
      toast({title: tExpenses('expenseError'), variant: 'destructive'});
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (expenseId: string) => {
    if (confirm(tExpenses('deleteConfirm'))) {
      try {
        await removeExpense(expenseId);
        toast({title: tExpenses('expenseSaved'), variant: 'success'});
      } catch {
        toast({title: tExpenses('expenseError'), variant: 'destructive'});
      }
    }
  };

  const openEdit = (expense: typeof data.expenses[0]) => {
    setEditingExpense(expense);
    setForm({
      category: expense.category,
      amount: expense.amount,
      date: expense.date,
      description: expense.description,
      recurring: expense.recurring,
      recurringDay: expense.recurringDay ?? 1
    });
    setShowForm(true);
  };

  return (
    <AdminPanel>
      <PanelHeader title={tNav('expenses')} subtitle={tExpenses('description')} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{tExpenses('totalExpenses')}</p>
              <AnimatedNumber value={monthlyExpenses} className="text-2xl font-bold" kind="currency" />
            </div>
            <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10">
              <Wallet className="size-6 text-primary" />
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{tExpenses('monthlyRecurring')}</p>
              <AnimatedNumber value={monthlyRecurring} className="text-2xl font-bold" kind="currency" />
            </div>
            <div className="flex size-12 items-center justify-center rounded-lg bg-amber/10">
              <TrendingUp className="size-6 text-amber-500" />
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{tExpenses('countLabel')}</p>
              <AnimatedNumber value={filteredExpenses.length} className="text-2xl font-bold" kind="number" />
            </div>
            <div className="flex size-12 items-center justify-center rounded-lg bg-green/10">
              <FileText className="size-6 text-green-500" />
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-surface p-4">
          <Button data-testid="expense-add" onClick={() => { setEditingExpense(null); setForm({category: 'rent', amount: 0, date: new Date().toISOString().slice(0, 10), description: '', recurring: false, recurringDay: 1}); setShowForm(true); }} className="w-full">
            <Plus className="mr-2 size-4" />
            {tExpenses('addExpense')}
          </Button>
        </div>
      </div>

      {showForm && (
        <div className="mb-6 rounded-lg border border-border bg-surface p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="text-lg font-semibold">{editingExpense ? tExpenses('editTitle') : tExpenses('addExpense')}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">{tExpenses('category')}</label>
                <Select value={form.category} onValueChange={(value) => setForm({...form, category: value as ExpenseCategory})}>
                  <SelectTrigger>
                    <SelectValue placeholder={tExpenses('category')} />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {tExpenses(c.labelKey)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">{tExpenses('amount')}</label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => setForm({...form, amount: parseFloat(e.target.value) || 0})}
                  required
                  data-testid="expense-amount"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">{tExpenses('date')}</label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({...form, date: e.target.value})}
                  required
                  data-testid="expense-date"
                />
              </div>
              <div className="flex items-end gap-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.recurring}
                    onChange={(e) => setForm({...form, recurring: e.target.checked})}
                    className="rounded border-input"
                  />
                  <span className="text-sm">{tExpenses('recurring')}</span>
                </label>
              </div>
              {form.recurring && (
                <div>
                  <label className="mb-1 block text-sm font-medium">{tExpenses('recurringDay')}</label>
                  <Input
                    type="number"
                    min="1"
                    max="28"
                    value={form.recurringDay}
                    onChange={(e) => setForm({...form, recurringDay: parseInt(e.target.value) || 1})}
                  />
                </div>
              )}
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium">{tExpenses('description')}</label>
                <Input
                  value={form.description}
                  onChange={(e) => setForm({...form, description: e.target.value})}
                  required
                  data-testid="expense-description"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                {t('settings.cancel')}
              </Button>
              <Button type="submit" disabled={submitting} data-testid="expense-save">
                {submitting ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
                {t('settings.save')}
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Input
            placeholder={t('shell.searchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
          />
        </div>
        <div className="flex items-center gap-2">
          <Select value={filterCategory} onValueChange={(value) => setFilterCategory(value as ExpenseCategory | 'all')}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder={tExpenses('filterCategory')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tExpenses('allCategories')}</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {tExpenses(c.labelKey)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterMonth} onValueChange={(value) => setFilterMonth(value)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder={tExpenses('filterMonth')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">{tExpenses('allMonths')}</SelectItem>
              {Array.from({length: 12}, (_, i) => {
                const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - i, 1));
                const key = date.toISOString().slice(0, 7);
                return <SelectItem key={key} value={key}>{formatDate(`${key}-01`, locale, {month: 'long', year: 'numeric'})}</SelectItem>;
              })}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-border bg-surface p-4">
          <h4 className="mb-4 font-medium">{tExpenses('categoryDistribution')}</h4>
          <p className="mb-4 text-sm text-muted-foreground">{tExpenses('categoryDistributionDesc')}</p>
          {donutData.length > 0 ? (
            <DonutChart data={donutData} centerValue={formatCurrency(expensesByCat.reduce((sum, item) => sum + item.value, 0), locale)} centerLabel={tExpenses('totalExpenses')} height={200} />
          ) : (
            <div className="h-48 flex items-center justify-center text-muted-foreground">
              {tExpenses('noExpenses')}
            </div>
          )}
        </div>
        <div className="rounded-lg border border-border bg-surface p-4">
          <h4 className="mb-4 font-medium">{tExpenses('categoryDetails')}</h4>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tExpenses('category')}</TableHead>
                <TableHead className="text-right">{tExpenses('amount')}</TableHead>
                <TableHead className="text-right">{tExpenses('count')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expensesByCat.map((item) => (
                <TableRow key={item.category}>
                  <TableCell>{tExpenses(item.labelKey)}</TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(item.value, locale)}</TableCell>
                  <TableCell className="text-right">
                    {data.expenses.filter((e) => e.category === item.category && e.date.startsWith(currentMonth)).length}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{tExpenses('date')}</TableHead>
            <TableHead>{tExpenses('category')}</TableHead>
            <TableHead>{tExpenses('description')}</TableHead>
            <TableHead className="text-right">{tExpenses('amount')}</TableHead>
            <TableHead>{tExpenses('recurring')}</TableHead>
            <TableHead className="text-right">{tExpenses('actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredExpenses.map((expense) => (
            <TableRow key={expense.id}>
              <TableCell>{formatDate(expense.date, locale)}</TableCell>
              <TableCell>
                <Badge variant="secondary">{tExpenses(categoryTranslationKeys[expense.category])}</Badge>
              </TableCell>
              <TableCell className="max-w-xs truncate">{expense.description}</TableCell>
              <TableCell className="text-right font-medium">{formatCurrency(expense.amount, locale)}</TableCell>
              <TableCell>
                {expense.recurring ? (
                  <Badge variant="default">{tExpenses('recurring')}</Badge>
                ) : (
                  <Badge variant="outline">{tExpenses('no')}</Badge>
                )}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(expense)}>
                    <FileText className="size-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleRemove(expense.id)} className="text-destructive hover:text-destructive">
                    <X className="size-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
          {filteredExpenses.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                {tExpenses('noExpenses')}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </AdminPanel>
  );
}