'use client';

import {useMemo, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Search, ShoppingCart, SlidersHorizontal} from 'lucide-react';
import {PageHeader} from '@/components/sections/page-header';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {Card} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {useToast} from '@/components/ui/toast';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {useCartStore} from '@/lib/store/cart-store';
import {stockStatus} from '@/lib/shop';
import {formatNumber} from '@/lib/utils';
import {ProductCard} from '@/components/shop/product-card';
import {ProductDialog} from '@/components/shop/product-dialog';
import {CartSheet} from '@/components/shop/cart-sheet';
import type {Product, ProductCategory} from '@/lib/data/types';

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'stock';
type StockKey = 'all' | 'in' | 'low' | 'out';

const CATEGORIES: Array<ProductCategory | 'all'> = [
  'all',
  'whey',
  'creatine',
  'bcaa',
  'bar',
  'shaker',
  'coffee',
  'drink',
  'supplement'
];

export function ShopPage() {
  const t = useTranslations('shopPage');
  const locale = useLocale();
  const data = useDemoData();
  const {toast} = useToast();
  const items = useCartStore((state) => state.items);
  const add = useCartStore((state) => state.add);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ProductCategory | 'all'>('all');
  const [sort, setSort] = useState<SortKey>('featured');
  const [stock, setStock] = useState<StockKey>('all');
  const [selected, setSelected] = useState<Product | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const products = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const list = data.products
      .filter((product) => product.active)
      .filter((product) => category === 'all' || product.category === category)
      .filter((product) => {
        if (stock === 'all') return true;
        const status = stockStatus(product);
        if (stock === 'in') return status === 'in_stock';
        if (stock === 'low') return status === 'low_stock';
        return status === 'out_of_stock';
      })
      .filter((product) => {
        if (!normalized) return true;
        return `${product.name} ${product.brand} ${product.category}`
          .toLowerCase()
          .includes(normalized);
      });

    return list.sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'stock') return b.stock - a.stock;
      return Number(b.stock > 0) - Number(a.stock > 0);
    });
  }, [data.products, query, category, sort, stock]);

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const addToCart = (product: Product, quantity = 1) => {
    if (product.stock <= 0) return;
    add(product.id, Math.min(quantity, product.stock));
    toast({
      title: t('added'),
      description: product.name,
      variant: 'success'
    });
  };

  return (
    <>
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        aside={
          <Button
            onClick={() => setCartOpen(true)}
            data-testid="cart-open"
            className="gap-2"
          >
            <ShoppingCart />
            {t('cart')}
            <Badge variant="solid" className="border-0 bg-background/20 px-2 text-foreground">
              {formatNumber(cartCount, locale)}
            </Badge>
          </Button>
        }
      />

      <section className="container py-10 sm:py-14">
        <Card className="p-4 sm:p-5">
          <div className="grid gap-3 lg:grid-cols-[1.4fr_.6fr_.6fr]">
            <div className="relative">
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('searchPlaceholder')}
                aria-label={t('search')}
                className="ps-9"
              />
            </div>
            <label className="flex items-center gap-2 rounded-md border border-input bg-surface px-3">
              <SlidersHorizontal className="size-4 shrink-0 text-muted-foreground" />
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
                aria-label={t('sort')}
                className="h-11 w-full bg-transparent text-sm focus:outline-none"
              >
                <option value="featured">{t('sortFeatured')}</option>
                <option value="price-asc">{t('sortPriceAsc')}</option>
                <option value="price-desc">{t('sortPriceDesc')}</option>
                <option value="stock">{t('sortStock')}</option>
              </select>
            </label>
            <label className="flex items-center gap-2 rounded-md border border-input bg-surface px-3">
              <select
                value={stock}
                onChange={(event) => setStock(event.target.value as StockKey)}
                aria-label={t('stockFilter')}
                className="h-11 w-full bg-transparent text-sm focus:outline-none"
              >
                <option value="all">{t('allStock')}</option>
                <option value="in">{t('inStockFilter')}</option>
                <option value="low">{t('lowStockFilter')}</option>
                <option value="out">{t('outStockFilter')}</option>
              </select>
            </label>
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((value) => {
              const active = category === value;
              return (
                <button
                  key={value}
                  type="button"
                  data-testid={`category-${value}`}
                  onClick={() => setCategory(value)}
                  aria-pressed={active}
                  className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border text-muted-foreground hover:border-primary/50 hover:text-primary'
                  }`}
                >
                  {value === 'all' ? t('allCategories') : t(`category.${value}`)}
                </button>
              );
            })}
          </div>
        </Card>

        <div className="mt-6 flex items-center justify-between gap-3">
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {t('results', {count: products.length})}
          </p>
          <Badge variant="outline">{t('cash')}</Badge>
        </div>

        {products.length > 0 ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                locale={locale}
                onOpen={() => {
                  setSelected(product);
                  setDialogOpen(true);
                }}
                onAdd={() => addToCart(product)}
              />
            ))}
          </div>
        ) : (
          <Card className="mt-4 p-10 text-center">
            <p className="font-display text-2xl font-bold uppercase tracking-wide">
              {t('empty')}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">{t('emptyDesc')}</p>
            <Button
              variant="outline"
              className="mt-5"
              onClick={() => {
                setQuery('');
                setCategory('all');
                setStock('all');
              }}
            >
              {t('allCategories')}
            </Button>
          </Card>
        )}
      </section>

      <ProductDialog
        key={selected?.id ?? 'none'}
        product={selected}
        locale={locale}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onAdd={addToCart}
      />
      <CartSheet open={cartOpen} onOpenChange={setCartOpen} />
    </>
  );
}
