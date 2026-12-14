'use client';

import {useTranslations} from 'next-intl';
import {Package, Plus} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {formatCurrency} from '@/lib/utils';
import {stockStatus} from '@/lib/shop';
import type {Product} from '@/lib/data/types';

const badgeVariant = {
  in_stock: 'success',
  low_stock: 'warning',
  out_of_stock: 'destructive'
} as const;

export function ProductCard({
  product,
  locale,
  onOpen,
  onAdd
}: {
  product: Product;
  locale: string;
  onOpen: () => void;
  onAdd: () => void;
}) {
  const t = useTranslations('shopPage');
  const status = stockStatus(product);
  const badgeKey =
    status === 'in_stock'
      ? 'stockIn'
      : status === 'low_stock'
        ? 'stockLow'
        : 'stockOut';

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-1 hover:border-primary/40">
      <button
        type="button"
        onClick={onOpen}
        className="relative flex h-32 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface"
        aria-label={`${t('view')} ${product.name}`}
      >
        <div className="ambient-grid absolute inset-0 opacity-50" aria-hidden />
        <div
          className="absolute -end-8 -top-8 size-24 rounded-full bg-primary/20 blur-2xl"
          aria-hidden
        />
        <Package className="relative size-10 text-primary" aria-hidden />
      </button>

      <div className="mt-4 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {product.brand}
          </p>
          <h3 className="mt-1 font-display text-lg font-bold uppercase leading-tight tracking-wide">
            {product.name}
          </h3>
        </div>
        <Badge variant={badgeVariant[status]} className="shrink-0">
          {t(badgeKey)}
        </Badge>
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        {t(`category.${product.category}`)} · {product.unit}
      </p>

      <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-4">
        <div>
          <p className="font-display text-2xl font-extrabold text-primary">
            {formatCurrency(product.price, locale)}
          </p>
          <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            {status === 'low_stock'
              ? t('onlyLeft', {count: product.stock})
              : t('perUnit')}
          </p>
        </div>
        <div className="flex gap-1.5">
          <Button variant="outline" size="sm" onClick={onOpen}>
            {t('view')}
          </Button>
          <Button
            size="icon"
            className="size-9"
            onClick={onAdd}
            disabled={status === 'out_of_stock'}
            data-testid={`quick-add-${product.id}`}
            aria-label={`${t('add')} ${product.name}`}
          >
            <Plus />
          </Button>
        </div>
      </div>
    </article>
  );
}
