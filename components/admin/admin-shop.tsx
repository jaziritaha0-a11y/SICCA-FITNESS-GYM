'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {
  AlertTriangle,
  Check,
  Package,
  PackageCheck,
  Pencil,
  Plus,
  ArrowUpDown,
  Search,
  ShoppingBag,
  Trash2,
  Wallet
} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle
} from '@/components/ui/dialog';
import {Input} from '@/components/ui/input';
import {useToast} from '@/components/ui/toast';
import {formatDate} from '@/lib/booking';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {stockStatus} from '@/lib/shop';
import {adjustStock, markOrderPickedUp, removeProduct} from '@/lib/admin/actions';
import type {Order, Product, ProductCategory, StockMovementType} from '@/lib/data/types';
import {cn, formatCurrency, formatNumber} from '@/lib/utils';
import {AdminEmpty, AdminPanel} from './admin-panel';
import {AdminProductPanel} from './admin-product-panel';

const statusVariant = {
  to_pickup: 'warning',
  picked_up: 'success',
  cancelled: 'outline'
} as const;

export function AdminShop() {
  const t = useTranslations('admin.shop');
  const tStatus = useTranslations('status');
  const tCategory = useTranslations('shopPage.category');
  const locale = useLocale();
  const data = useDemoData();
  const {toast} = useToast();
  const [tab, setTab] = useState<'products' | 'orders'>('products');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [lowOnly, setLowOnly] = useState(false);
  const [orderStatus, setOrderStatus] = useState('all');
  const [productOpen, setProductOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [stockTarget, setStockTarget] = useState<Product | null>(null);
  const [stockType, setStockType] = useState<StockMovementType>('in');
  const [quantity, setQuantity] = useState('1');
  const [reason, setReason] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [busy, setBusy] = useState(false);


  const lowStock = data.products.filter(
    (product) => product.active && stockStatus(product) !== 'in_stock'
  );
  const pendingOrders = data.orders.filter((order) => order.status === 'to_pickup');
  const inventoryValue = data.products.reduce(
    (total, product) => total + product.cost * product.stock,
    0
  );
  const categories = [...new Set(data.products.map((product) => product.category))];
  const products = data.products.filter((product) => {
    if (lowOnly && stockStatus(product) === 'in_stock') return false;
    if (category !== 'all' && product.category !== category) return false;
    const haystack = `${product.name} ${product.brand}`.toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  });
  const orders = data.orders
    .filter((order) => orderStatus === 'all' || order.status === orderStatus)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const openStock = (product: Product) => {
    setStockTarget(product);
    setStockType('in');
    setQuantity('1');
    setReason('');
  };

  const submitStock = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!stockTarget) return;
    setBusy(true);
    try {
      await adjustStock({
        productId: stockTarget.id,
        type: stockType,
        quantity: Number(quantity) || 0,
        reason
      });
      toast({title: t('stockUpdated'), variant: 'success'});
      setStockTarget(null);
    } catch {
      toast({title: t('stockError'), variant: 'destructive'});
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await removeProduct(deleteTarget.id);
      toast({title: t('productRemoved'), variant: 'success'});
      setDeleteTarget(null);
    } catch {
      toast({title: t('productError'), variant: 'destructive'});
    } finally {
      setBusy(false);
    }
  };

  const pickUp = async (order: Order) => {
    setBusy(true);
    try {
      await markOrderPickedUp(order.id);
      toast({title: t('orderPickedUp'), variant: 'success'});
    } catch {
      toast({title: t('orderError'), variant: 'destructive'});
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-primary">
            {t('eyebrow')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
            {t('title')}
          </h1>
          <p className="mt-1 max-w-2xl text-xs text-muted-foreground sm:text-sm">
            {t('description')}
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          data-testid="product-add"
          onClick={() => {
            setEditing(null);
            setProductOpen(true);
          }}
        >
          <Plus />
          {t('add')}
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {label: t('activeProducts'), value: data.products.filter((p) => p.active).length, icon: Package, tone: 'text-primary'},
          {label: t('inventoryValue'), value: formatCurrency(inventoryValue, locale), icon: Wallet, tone: 'text-success'},
          {label: t('lowStock'), value: lowStock.length, icon: AlertTriangle, tone: lowStock.length ? 'text-warning' : 'text-success'},
          {label: t('pendingOrders'), value: pendingOrders.length, icon: ShoppingBag, tone: 'text-primary'}
        ].map((metric) => (
          <AdminPanel key={metric.label} className="p-4">
            <div className="flex items-center justify-between">
              <span className={cn('flex size-8 items-center justify-center rounded-lg bg-surface', metric.tone)}>
                <metric.icon className="size-4" />
              </span>
            </div>
            <span className="mt-3 block font-display text-2xl font-extrabold leading-none">
              {typeof metric.value === 'number' ? formatNumber(metric.value, locale) : metric.value}
            </span>
            <p className="mt-2 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              {metric.label}
            </p>
          </AdminPanel>
        ))}
      </div>

      <AdminPanel>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 p-3">
          <div className="flex gap-1">
            <Button
              type="button"
              size="sm"
              variant={tab === 'products' ? 'default' : 'ghost'}
              onClick={() => setTab('products')}
              data-testid="shop-tab-products"
            >
              <Package />
              {t('productsTab')}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={tab === 'orders' ? 'default' : 'ghost'}
              onClick={() => setTab('orders')}
              data-testid="shop-tab-orders"
            >
              <ShoppingBag />
              {t('ordersTab')}
              <Badge variant={pendingOrders.length ? 'default' : 'outline'}>
                {pendingOrders.length}
              </Badge>
            </Button>
          </div>
          {tab === 'products' ? (
            <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
              <div className="relative min-w-40 flex-1 sm:max-w-56">
                <Search className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t('searchProduct')}
                  className="h-8 ps-9 text-xs"
                />
              </div>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="h-8 rounded-lg border border-border bg-surface px-2 text-xs outline-none focus:border-primary"
              >
                <option value="all">{t('allCategories')}</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {tCategory(item as ProductCategory)}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                size="sm"
                variant={lowOnly ? 'default' : 'outline'}
                onClick={() => setLowOnly((value) => !value)}
              >
                <AlertTriangle />
                {t('lowOnly')}
              </Button>
            </div>
          ) : (
            <select
              value={orderStatus}
              onChange={(event) => setOrderStatus(event.target.value)}
              className="h-8 rounded-lg border border-border bg-surface px-2 text-xs outline-none focus:border-primary"
            >
              <option value="all">{t('allOrders')}</option>
              <option value="to_pickup">{tStatus('to_pickup')}</option>
              <option value="picked_up">{tStatus('picked_up')}</option>
              <option value="cancelled">{tStatus('cancelled')}</option>
            </select>
          )}
        </div>

        {tab === 'products' ? (
          products.length === 0 ? (
            <AdminEmpty label={t('noProducts')} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-sm">
                <thead>
                  <tr className="border-b border-border/70 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                    <th className="px-4 py-2.5 text-start font-semibold">{t('product')}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t('category')}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t('price')}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t('stock')}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t('threshold')}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t('state')}</th>
                    <th className="px-4 py-2.5 text-end font-semibold">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const status = stockStatus(product);
                    return (
                      <tr
                        key={product.id}
                        data-testid={`product-row-${product.id}`}
                        className="border-b border-border/50 last:border-0 hover:bg-surface/60"
                      >
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                              <Package className="size-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="max-w-48 truncate text-xs font-semibold">{product.name}</p>
                              <p className="text-[10px] text-muted-foreground">{product.brand}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-xs text-muted-foreground">
                          {tCategory(product.category)}
                        </td>
                        <td className="px-3 py-2.5 text-xs font-semibold">
                          {formatCurrency(product.price, locale)}
                        </td>
                        <td className="px-3 py-2.5 text-xs tabular-nums">
                          {product.stock} {product.unit}
                        </td>
                        <td className="px-3 py-2.5 text-xs text-muted-foreground">
                          {product.alertThreshold}
                        </td>
                        <td className="px-3 py-2.5">
                          {!product.active ? (
                            <Badge variant="outline">{t('inactive')}</Badge>
                          ) : status === 'in_stock' ? (
                            <Badge variant="success">{t('inStock')}</Badge>
                          ) : status === 'low_stock' ? (
                            <Badge variant="warning">{t('lowStockBadge')}</Badge>
                          ) : (
                            <Badge variant="destructive">{t('outStock')}</Badge>
                          )}
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex justify-end gap-1">
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="size-8"
                              onClick={() => openStock(product)}
                              data-testid={`stock-${product.id}`}
                              aria-label={t('moveStock')}
                              title={t('moveStock')}
                            >
                              <ArrowUpDown />
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="size-8"
                              onClick={() => {
                                setEditing(product);
                                setProductOpen(true);
                              }}
                              aria-label={t('edit')}
                              title={t('edit')}
                            >
                              <Pencil />
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="size-8 text-destructive"
                              onClick={() => setDeleteTarget(product)}
                              aria-label={t('remove')}
                              title={t('remove')}
                            >
                              <Trash2 />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : orders.length === 0 ? (
          <AdminEmpty label={t('noOrders')} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="border-b border-border/70 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                  <th className="px-4 py-2.5 text-start font-semibold">{t('order')}</th>
                  <th className="px-3 py-2.5 text-start font-semibold">{t('customer')}</th>
                  <th className="px-3 py-2.5 text-start font-semibold">{t('items')}</th>
                  <th className="px-3 py-2.5 text-start font-semibold">{t('pickup')}</th>
                  <th className="px-3 py-2.5 text-start font-semibold">{t('total')}</th>
                  <th className="px-3 py-2.5 text-start font-semibold">{t('state')}</th>
                  <th className="px-4 py-2.5 text-end font-semibold">{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    data-testid={`order-row-${order.id}`}
                    className="border-b border-border/50 last:border-0 hover:bg-surface/60"
                  >
                    <td className="px-4 py-2.5">
                      <p className="text-xs font-semibold text-primary">{order.id.toUpperCase()}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {formatDate(order.createdAt.slice(0, 10), locale)}
                      </p>
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="text-xs font-semibold">{order.customerName}</p>
                      <p className="text-[10px] text-muted-foreground">{order.phone}</p>
                    </td>
                    <td className="max-w-56 px-3 py-2.5">
                      <p className="truncate text-[11px] text-muted-foreground">
                        {order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ')}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-muted-foreground">
                      {order.pickupTime ?? '—'}
                    </td>
                    <td className="px-3 py-2.5 text-xs font-semibold">
                      {formatCurrency(order.total, locale)}
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge variant={statusVariant[order.status]}>{tStatus(order.status)}</Badge>
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex justify-end">
                        {order.status === 'to_pickup' ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={busy}
                            data-testid={`order-pickup-${order.id}`}
                            onClick={() => void pickUp(order)}
                          >
                            <PackageCheck />
                            {t('markPickedUp')}
                          </Button>
                        ) : order.status === 'picked_up' ? (
                          <span className="flex items-center gap-1 text-[10px] font-semibold text-success">
                            <Check className="size-3" />
                            {t('done')}
                          </span>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminPanel>

      {productOpen ? (
        <AdminProductPanel
          key={editing?.id ?? 'new-product'}
          open
          onOpenChange={setProductOpen}
          product={editing}
        />
      ) : null}

      <Dialog open={Boolean(stockTarget)} onOpenChange={(open) => !open && setStockTarget(null)}>
        <DialogContent className="max-w-sm">
          <DialogTitle className="font-display text-2xl font-extrabold uppercase">
            {t('stockTitle')}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {stockTarget?.name} · {t('currentStock')}: {stockTarget?.stock} {stockTarget?.unit}
          </DialogDescription>
          <form onSubmit={submitStock} className="mt-4 space-y-3">
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('movement')}</span>
              <select
                value={stockType}
                onChange={(event) => setStockType(event.target.value as StockMovementType)}
                className="h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-sm outline-none focus:border-primary"
              >
                <option value="in">{t('stockIn')}</option>
                <option value="out">{t('stockOut')}</option>
              </select>
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('quantity')}</span>
              <Input
                data-testid="stock-quantity"
                type="number"
                min={1}
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                className="h-9"
                required
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('reason')}</span>
              <Input
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className="h-9"
                placeholder={t('reasonPlaceholder')}
              />
            </label>
            <Button type="submit" className="w-full" disabled={busy} data-testid="stock-save">
              {busy ? t('saving') : t('save')}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="max-w-sm">
          <DialogTitle className="font-display text-2xl font-extrabold uppercase">
            {t('removeTitle')}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {t('removeDesc', {name: deleteTarget?.name ?? ''})}
          </DialogDescription>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={busy}>
              {t('cancel')}
            </Button>
            <Button variant="destructive" onClick={() => void remove()} disabled={busy}>
              {t('remove')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

