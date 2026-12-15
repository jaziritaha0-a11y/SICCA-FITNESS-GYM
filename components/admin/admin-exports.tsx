'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {Download, Loader2, Users, Wallet, ShoppingBag, TrendingUp} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {cn} from '@/lib/utils';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {AdminPanel, PanelHeader} from './admin-panel';
import {
  exportMembersCsv,
  exportSalesCsv,
  exportExpensesCsv,
  exportProfitCsv
} from '@/lib/admin/actions';
import {useToast} from '@/components/ui/toast';

export function AdminExports() {
  const tNav = useTranslations('admin.nav');
  const tExports = useTranslations('admin.exports');
  const {toast} = useToast();
  const data = useDemoData();
  const [preparing, setPreparing] = useState<string | null>(null);

  const exportCsv = async (
    key: string,
    generator: () => string,
    filename: string
  ) => {
    setPreparing(key);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const csv = generator();
      const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      link.click();
      URL.revokeObjectURL(link.href);
      toast({title: tExports('ready'), variant: 'success'});
    } catch {
      toast({title: tExports('error'), variant: 'destructive'});
    } finally {
      setPreparing(null);
    }
  };

  const exports = [
    {
      key: 'members',
      icon: Users,
      title: tExports('exportMembers'),
      description: tExports('membersDesc'),
      generate: () => exportMembersCsv(data.members, data.plans),
      filename: `membres-${new Date().toISOString().slice(0, 10)}.csv`
    },
    {
      key: 'sales',
      icon: ShoppingBag,
      title: tExports('exportSales'),
      description: tExports('salesDesc'),
      generate: () => exportSalesCsv(data.orders, data.products),
      filename: `ventes-${new Date().toISOString().slice(0, 10)}.csv`
    },
    {
      key: 'expenses',
      icon: Wallet,
      title: tExports('exportExpenses'),
      description: tExports('expensesDesc'),
      generate: () => exportExpensesCsv(data.expenses),
      filename: `depenses-${new Date().toISOString().slice(0, 10)}.csv`
    },
    {
      key: 'profit',
      icon: TrendingUp,
      title: tExports('exportProfit'),
      description: tExports('profitDesc'),
      generate: () => exportProfitCsv(data),
      filename: `resultat-${new Date().toISOString().slice(0, 10)}.csv`
    }
  ];

  return (
    <AdminPanel>
      <PanelHeader title={tNav('exports')} subtitle={tExports('description')} />
      <div className="grid gap-4 md:grid-cols-2" data-testid="exports-list">
        {exports.map((exp) => (
          <div
            key={exp.key}
            className={cn(
              'flex items-start gap-4 rounded-lg border border-border bg-surface p-6 transition-colors hover:border-primary/50',
              preparing === exp.key && 'border-primary bg-primary/5'
            )}
          >
            <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <exp.icon className="size-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold truncate">{exp.title}</h4>
              <p className="mt-1 text-sm text-muted-foreground">{exp.description}</p>
            </div>
            <Button
              onClick={() => exportCsv(exp.key, exp.generate, exp.filename)}
              disabled={preparing !== null}
              className="shrink-0"
            >
              {preparing === exp.key ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  <Download className="mr-2 size-4" />
                  {tExports('download')}
                </>
              )}
            </Button>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-lg border border-amber/30 bg-amber/10 p-4">
        <h4 className="mb-2 font-medium">Format des fichiers</h4>
        <ul className="space-y-1 text-sm text-muted-foreground">
          <li>• Encoding: UTF-8 (compatible Excel FR/AR)</li>
          <li>• Separateur: Point-virgule (;) pour compatibilité regionale</li>
          <li>• Dates: Format ISO YYYY-MM-DD</li>
          <li>• Montants: 2 decimales, separateur point</li>
        </ul>
      </div>
    </AdminPanel>
  );
}