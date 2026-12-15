'use client';

import {useLocale, useTranslations} from 'next-intl';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  DollarSign,
  TrendingDown,
  TrendingUp,
  Wallet
} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@/components/ui/table';
import {cn} from '@/lib/utils';
import {formatCurrency} from '@/lib/utils';
import {formatDate} from '@/lib/booking';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {AdminPanel, PanelHeader} from './admin-panel';
import {AnimatedNumber} from './admin-number';
import {AreaTrend, CHART_COLORS} from './admin-charts';
import {
  monthlyProfit,
  productMargins,
  topProfitableProducts,
  breakevenRevenue,
  profitCurve,
  shopMargin
} from '@/lib/admin/analytics';

export function AdminProfit() {
  const tNav = useTranslations('admin.nav');
  const tProfit = useTranslations('admin.profit');
  const data = useDemoData();
  const locale = useLocale();

  const today = new Date();
  const currentKey = today.toISOString().slice(0, 7);
  const previousDate = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 1, 15, 12));
  const previousKey = previousDate.toISOString().slice(0, 7);

  const current = monthlyProfit(data, currentKey);
  const previous = monthlyProfit(data, previousKey);
  const profitChange = previous.profit === 0 ? 0 : Math.round(((current.profit - previous.profit) / Math.abs(previous.profit)) * 1000) / 10;

  const margins = productMargins(data);
  const topProducts = topProfitableProducts(data, 5);
  const breakeven = breakevenRevenue(data, currentKey);
  const profitHistory = profitCurve(data);
  const currentShopMargin = shopMargin(data, currentKey);

  const profitChartData = profitHistory.map((point) => ({
    label: formatDate(`${point.key}-01`, locale, {month: 'short'}),
    value: point.value
  }));

  const revenueSources = [
    {key: 'subscriptions', label: tProfit('revenueSubscriptions'), value: current.revenue * 0.6, color: CHART_COLORS[0]},
    {key: 'shop', label: tProfit('revenueShop'), value: current.revenue * 0.25, color: CHART_COLORS[1]},
    {key: 'external', label: tProfit('revenueExternal'), value: current.revenue * 0.1, color: CHART_COLORS[2]},
    {key: 'services', label: tProfit('revenueServices'), value: current.revenue * 0.05, color: CHART_COLORS[3]}
  ];

  return (
    <AdminPanel>
      <PanelHeader title={tNav('profit')} subtitle={tProfit('description')} />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{tProfit('profitCard')}</p>
              <div className="flex items-baseline gap-2">
                <AnimatedNumber
                  value={current.profit}
                  data-testid="profit-card-value"
                  className={cn('text-2xl font-bold', current.profit >= 0 ? 'text-green-500' : 'text-destructive')}
                  kind="currency"
                />
                {profitChange !== 0 && (
                  <Badge variant={profitChange >= 0 ? 'default' : 'destructive'}>
                    {profitChange >= 0 ? <ArrowUpRight className="mr-1 size-3" /> : <ArrowDownRight className="mr-1 size-3" />}
                    {Math.abs(profitChange)}% vs mois dernier
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">{tProfit('profitHint')}</p>
            </div>
            <div className="flex size-12 items-center justify-center rounded-lg bg-green/10">
              <Wallet className="size-6 text-green-500" />
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{tProfit('revenue')}</p>
              <AnimatedNumber value={current.revenue} className="text-2xl font-bold" kind="currency" />
            </div>
            <div className="flex size-12 items-center justify-center rounded-lg bg-blue/10">
              <DollarSign className="size-6 text-blue-500" />
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{tProfit('purchaseCost')}</p>
              <AnimatedNumber value={current.purchaseCost} className="text-2xl font-bold text-amber-500" kind="currency" />
            </div>
            <div className="flex size-12 items-center justify-center rounded-lg bg-amber/10">
              <TrendingDown className="size-6 text-amber-500" />
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{tProfit('expenses')}</p>
              <AnimatedNumber value={current.expenses} className="text-2xl font-bold text-destructive" kind="currency" />
            </div>
            <div className="flex size-12 items-center justify-center rounded-lg bg-red/10">
              <TrendingUp className="size-6 text-destructive" />
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg border border-border bg-surface p-4">
          <h4 className="mb-4 font-medium">{tProfit('breakeven')}</h4>
          <p className="mb-2 text-sm text-muted-foreground">{tProfit('breakevenDesc')}</p>
          <AnimatedNumber value={breakeven} className="text-3xl font-bold text-primary" kind="currency" />
          <p className="mt-2 text-sm text-muted-foreground">{tProfit('breakevenRevenue')}</p>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <h4 className="mb-4 font-medium">{tProfit('shopMargin')}</h4>
          <p className="mb-2 text-sm text-muted-foreground">{tProfit('shopMarginDesc')}</p>
          <AnimatedNumber value={currentShopMargin} className="text-3xl font-bold text-green-500" kind="currency" />
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <h4 className="mb-4 font-medium">{tProfit('marginTitle')}</h4>
          <p className="mb-2 text-sm text-muted-foreground">{tProfit('productMarginDesc')}</p>
          <div className="space-y-2">
            {topProducts.slice(0, 3).map((product) => (
              <div key={product.productId} className="flex items-center justify-between">
                <span className="text-sm truncate pr-2">{product.name}</span>
                <span className="font-medium text-green-500">{formatCurrency(product.margin, locale)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-surface p-4">
          <h4 className="mb-4 font-medium">{tProfit('profitCurve')}</h4>
          <p className="mb-4 text-sm text-muted-foreground">{tProfit('profitCurveDesc')}</p>
          <div className="h-64">
            <AreaTrend
              data={profitChartData}
              color={CHART_COLORS[0]}
              kind="currency"
            />
          </div>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <h4 className="mb-4 font-medium">{tProfit('revenueSourcesTitle')}</h4>
          <div className="h-64 flex items-center justify-center">
            <div className="w-full max-w-xs">
              {revenueSources.map((source) => (
                <div key={source.key} className="mb-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span className="size-3 rounded-full" style={{backgroundColor: source.color}} />
                      {source.label}
                    </span>
                    <span className="font-medium">{formatCurrency(source.value, locale)}</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${current.revenue > 0 ? (source.value / current.revenue) * 100 : 0}%`,
                        backgroundColor: source.color
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6 rounded-lg border border-border bg-surface p-4">
        <h4 className="mb-4 font-medium">{tProfit('marginTitle')}</h4>
        <p className="mb-4 text-sm text-muted-foreground">{tProfit('productMarginDesc')}</p>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{tProfit('product')}</TableHead>
              <TableHead className="text-right">{tProfit('productPrice')}</TableHead>
              <TableHead className="text-right">{tProfit('averageCost')}</TableHead>
              <TableHead className="text-right">{tProfit('margin')}</TableHead>
              <TableHead className="text-right">{tProfit('marginPercent')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {margins.map((margin) => {
              const product = data.products.find((p) => p.id === margin.productId);
              return (
                <TableRow key={margin.productId}>
                  <TableCell className="font-medium">{product?.name}</TableCell>
                  <TableCell className="text-right">{formatCurrency(product?.price ?? 0, locale)}</TableCell>
                  <TableCell className="text-right">{formatCurrency((product?.price ?? 0) - margin.margin, locale)}</TableCell>
                  <TableCell className="text-right font-medium text-green-500">{formatCurrency(margin.margin, locale)}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={margin.marginPercent >= 30 ? 'default' : margin.marginPercent >= 15 ? 'secondary' : 'destructive'}>
                      {margin.marginPercent.toFixed(1)}%
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <div className="rounded-lg border border-amber/30 bg-amber/10 p-4">
        <p className="flex items-center gap-2 text-sm text-amber-800">
          <AlertTriangle className="size-4" />
          {tProfit('disclaimer')}
        </p>
      </div>
    </AdminPanel>
  );
}