'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {Minus, Package, Plus, ShoppingCart} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {formatCurrency} from '@/lib/utils';
import {stockStatus} from '@/lib/shop';
import type {Product} from '@/lib/data/types';

export function ProductDialog({
  product,
  locale,
  open,
  onOpenChange,
  onAdd
}: {
  product: Product | null;
  locale: string;
  open: boolean;
  onOpenChange: (value: boolean) => void;
  onAdd: (product: Product, quantity: number) => void;
}) {
  const t = useTranslations('shopPage');
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;
  const status = stockStatus(product);
  const max = Math.max(1, product.stock);
  const activeQuantity = Math.min(quantity, max);
  const badgeKey =
    status === 'in_stock'
      ? 'stockIn'
      : status === 'low_stock'
        ? 'stockLow'
        : 'stockOut';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface">
          <div className="ambient-grid absolute inset-0 opacity-50" aria-hidden />
          <div
            className="absolute -end-10 -top-10 size-32 rounded-full bg-primary/20 blur-3xl"
            aria-hidden
          />
          <Package className="relative size-14 text-primary" aria-hidden />
        </div>
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{t(`category.${product.category}`)}</Badge>
            <Badge
              variant={
                status === 'in_stock'
                  ? 'success'
                  : status === 'low_stock'
                    ? 'warning'
                    : 'destructive'
              }
            >
              {t(badgeKey)}
            </Badge>
          </div>
          <DialogTitle>{product.name}</DialogTitle>
          <DialogDescription>
            {product.brand} · {product.unit}
            {status === 'low_stock' ? ` · ${t('onlyLeft', {count: product.stock})}` : ''}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between gap-4 rounded-md border border-border bg-surface px-4 py-3">
          <span className="font-display text-3xl font-extrabold text-primary">
            {formatCurrency(product.price, locale)}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="size-9"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              disabled={activeQuantity <= 1}
              aria-label={t('remove')}
            >
              <Minus />
            </Button>
            <span className="w-8 text-center font-display text-xl font-bold tabular-nums">
              {activeQuantity}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="size-9"
              onClick={() => setQuantity((value) => Math.min(max, value + 1))}
              disabled={activeQuantity >= max}
              aria-label={t('add')}
            >
              <Plus />
            </Button>
          </div>
        </div>

        <Button
          className="w-full"
          disabled={status === 'out_of_stock'}
          data-testid="product-dialog-add"
          onClick={() => {
            onAdd(product, activeQuantity);
            onOpenChange(false);
          }}
        >
          <ShoppingCart />
          {status === 'out_of_stock' ? t('outOfStock') : t('add')}
        </Button>
        <p className="text-center text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          {t('cash')}
        </p>
      </DialogContent>
    </Dialog>
  );
}
