'use client';

import {useMemo, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2
} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Sheet, SheetClose, SheetContent} from '@/components/ui/sheet';
import {useToast} from '@/components/ui/toast';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {useCartStore} from '@/lib/store/cart-store';
import {formatCurrency} from '@/lib/utils';
import {localPhone, spaceStartTimes} from '@/lib/booking';
import {ShopError, cartTotal, checkoutOrder} from '@/lib/shop';
import type {Order} from '@/lib/data/types';

export function CartSheet({
  open,
  onOpenChange
}: {
  open: boolean;
  onOpenChange: (value: boolean) => void;
}) {
  const t = useTranslations('shopPage');
  const locale = useLocale();
  const data = useDemoData();
  const {toast} = useToast();
  const items = useCartStore((state) => state.items);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const remove = useCartStore((state) => state.remove);
  const clear = useCartStore((state) => state.clear);
  const lines = useMemo(
    () =>
      items
        .map((line) => ({
          line,
          product: data.products.find((product) => product.id === line.productId)
        }))
        .filter((entry) => Boolean(entry.product)),
    [items, data.products]
  );
  const total = cartTotal(items, data.products);
  const boutique = data.spaces.find((space) => space.slug === 'boutique-cafe');
  const pickupOptions = boutique ? spaceStartTimes(boutique) : ['09:00', '12:00', '18:00'];
  const [form, setForm] = useState({
    name: '',
    phone: '',
    pickupTime: pickupOptions[0] ?? '09:00'
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!form.name.trim() || !localPhone(form.phone)) {
      setError(t('invalidPhone'));
      return;
    }
    if (!form.pickupTime) {
      setError(t('required'));
      return;
    }
    setSubmitting(true);
    try {
      const created = await checkoutOrder({
        name: form.name,
        phone: form.phone,
        pickupTime: form.pickupTime,
        items
      });
      setOrder(created);
      clear();
      setForm({name: '', phone: '', pickupTime: pickupOptions[0] ?? '09:00'});
      toast({title: t('successTitle'), variant: 'success'});
    } catch (cause) {
      const message =
        cause instanceof ShopError && cause.code === 'stock'
          ? t('insufficient')
          : t('error');
      setError(message);
      toast({title: message, variant: 'destructive'});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="gap-4">
        <div className="pe-8">
          <p className="eyebrow">{t('cart')}</p>
          <h2 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-wide">
            {t('cartTitle')}
          </h2>
        </div>

        {order ? (
          <div className="flex flex-1 flex-col justify-center gap-4">
            <span className="flex size-14 items-center justify-center rounded-full bg-success/15 text-success">
              <CheckCircle2 className="size-7" />
            </span>
            <div>
              <h3 className="font-display text-2xl font-extrabold uppercase tracking-wide">
                {t('successTitle')}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{t('successDesc')}</p>
            </div>
            <div className="rounded-lg border border-border bg-surface p-4">
              <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                {t('orderNumber')}
              </p>
              <p
                data-testid="cart-success-number"
                className="mt-1 font-display text-2xl font-extrabold text-primary"
              >
                {order.id.toUpperCase()}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                {order.customerName} · {order.pickupTime} ·{' '}
                {formatCurrency(order.total, locale)}
              </p>
            </div>
            <SheetClose asChild>
              <Button variant="outline" onClick={() => setOrder(null)}>
                {t('continueShopping')}
              </Button>
            </SheetClose>
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-secondary text-muted-foreground">
              <ShoppingBag className="size-7" />
            </span>
            <div>
              <p className="font-display text-xl font-bold uppercase tracking-wide">
                {t('cartEmpty')}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{t('cartEmptyDesc')}</p>
            </div>
            <SheetClose asChild>
              <Button variant="outline">{t('continueShopping')}</Button>
            </SheetClose>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto pe-1">
              {lines.map(({line, product}) => {
                if (!product) return null;
                return (
                  <div
                    key={line.productId}
                    className="rounded-lg border border-border bg-surface p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                          {product.brand}
                        </p>
                        <p className="truncate text-sm font-semibold">{product.name}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(product.id)}
                        className="text-muted-foreground transition-colors hover:text-destructive"
                        aria-label={t('remove')}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="icon"
                          className="size-8"
                          onClick={() =>
                            setQuantity(line.productId, line.quantity - 1)
                          }
                          aria-label={t('remove')}
                        >
                          <Minus />
                        </Button>
                        <span className="w-7 text-center text-sm font-bold tabular-nums">
                          {line.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="size-8"
                          onClick={() =>
                            setQuantity(
                              line.productId,
                              Math.min(product.stock, line.quantity + 1)
                            )
                          }
                          disabled={line.quantity >= product.stock}
                          aria-label={t('add')}
                        >
                          <Plus />
                        </Button>
                      </div>
                      <span className="font-display text-lg font-extrabold text-primary">
                        {formatCurrency(product.price * line.quantity, locale)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  {t('total')}
                </span>
                <span className="font-display text-3xl font-extrabold text-primary">
                  {formatCurrency(total, locale)}
                </span>
              </div>
              <Badge variant="outline" className="mt-2">
                {t('items', {count: items.reduce((sum, item) => sum + item.quantity, 0)})}
              </Badge>

              <form onSubmit={submit} className="mt-4 space-y-3">
                <p className="font-display text-lg font-bold uppercase tracking-wide">
                  {t('checkoutTitle')}
                </p>
                <p className="text-xs text-muted-foreground">{t('checkoutDesc')}</p>
                <Input
                  id="cart-name"
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({...current, name: event.target.value}))
                  }
                  placeholder={t('namePlaceholder')}
                  autoComplete="name"
                  required
                />
                <Input
                  id="cart-phone"
                  value={form.phone}
                  onChange={(event) =>
                    setForm((current) => ({...current, phone: event.target.value}))
                  }
                  placeholder={t('phonePlaceholder')}
                  inputMode="tel"
                  autoComplete="tel"
                  required
                />
                <label htmlFor="cart-pickup" className="block text-xs font-semibold">
                  {t('pickupTime')}
                </label>
                <select
                  id="cart-pickup"
                  data-testid="cart-pickup"
                  value={form.pickupTime}
                  onChange={(event) =>
                    setForm((current) => ({...current, pickupTime: event.target.value}))
                  }
                  className="h-11 w-full rounded-md border border-input bg-surface px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  {pickupOptions.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-muted-foreground">{t('pickupHint')}</p>
                {error ? (
                  <p role="alert" className="text-xs font-semibold text-destructive">
                    {error}
                  </p>
                ) : null}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={submitting}
                  data-testid="cart-submit"
                >
                  {submitting ? <Loader2 className="animate-spin" /> : <CheckCircle2 />}
                  {submitting ? t('submitting') : t('submitOrder')}
                </Button>
                <button
                  type="button"
                  onClick={() => clear()}
                  className="w-full text-center text-[10px] uppercase tracking-[0.16em] text-muted-foreground hover:text-destructive"
                >
                  {t('clear')}
                </button>
              </form>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
