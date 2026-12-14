'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Package, RotateCcw} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {Card} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import {useToast} from '@/components/ui/toast';
import {formatCurrency} from '@/lib/utils';
import {formatDate} from '@/lib/booking';
import {cancelOrder, ShopError} from '@/lib/shop';
import type {Order} from '@/lib/data/types';

const statusVariant = {
  to_pickup: 'warning',
  picked_up: 'success',
  cancelled: 'outline'
} as const;

export function AdminOrders({orders, limit}: {orders: Order[]; limit?: number}) {
  const t = useTranslations('admin');
  const tStatus = useTranslations('status');
  const locale = useLocale();
  const {toast} = useToast();
  const [target, setTarget] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);
  const rows = [...orders]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit ?? orders.length);

  const confirm = async () => {
    if (!target) return;
    setBusy(true);
    try {
      await cancelOrder(target.id);
      toast({title: t('cancelDone'), variant: 'success'});
      setTarget(null);
    } catch (cause) {
      toast({
        title: cause instanceof ShopError ? t('cancelError') : t('error'),
        variant: 'destructive'
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="space-y-2">
        {rows.length === 0 ? (
          <Card className="p-6 text-sm text-muted-foreground">{t('empty')}</Card>
        ) : (
          rows.map((order) => (
            <Card
              key={order.id}
              data-testid={`admin-order-${order.id}`}
              className="grid gap-3 p-4 sm:grid-cols-[1fr_auto] sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-bold text-primary">
                    {order.id.toUpperCase()}
                  </span>
                  <Badge variant={statusVariant[order.status]}>
                    {tStatus(order.status)}
                  </Badge>
                  <Badge variant="outline">
                    <Package className="size-3" />
                    {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                  </Badge>
                </div>
                <p className="mt-1 text-sm font-semibold">
                  {order.customerName} · {order.phone}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ')}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                  {t('pickup')}: {order.pickupTime ?? '—'} ·{' '}
                  {formatDate(order.createdAt.slice(0, 10), locale)}
                </p>
              </div>
              <div className="flex items-end justify-between gap-3 sm:flex-col sm:items-end">
                <p className="font-display text-lg font-extrabold text-primary">
                  {formatCurrency(order.total, locale)}
                </p>
                {order.status === 'to_pickup' ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setTarget(order)}
                  >
                    <RotateCcw />
                    {t('cancel')}
                  </Button>
                ) : null}
              </div>
            </Card>
          ))
        )}
      </div>

      <Dialog open={Boolean(target)} onOpenChange={(open) => !open && setTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('cancel')}</DialogTitle>
            <DialogDescription>{t('confirmCancel')}</DialogDescription>
          </DialogHeader>
          {target ? (
            <div className="rounded-md border border-border bg-surface p-3 text-sm">
              <p className="font-semibold">{target.id.toUpperCase()}</p>
              <p className="text-xs text-muted-foreground">
                {target.customerName} · {formatCurrency(target.total, locale)}
              </p>
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setTarget(null)} disabled={busy}>
              {t('keep')}
            </Button>
            <Button
              variant="destructive"
              onClick={confirm}
              disabled={busy}
              data-testid="admin-cancel-confirm"
            >
              {t('cancel')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
