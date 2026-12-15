'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {Button} from '@/components/ui/button';
import {DialogDescription, DialogTitle} from '@/components/ui/dialog';
import {Input} from '@/components/ui/input';
import {Sheet, SheetContent} from '@/components/ui/sheet';
import {Switch} from '@/components/ui/switch';
import {useToast} from '@/components/ui/toast';
import {saveProduct} from '@/lib/admin/actions';
import type {Product, ProductCategory} from '@/lib/data/types';
import {cn} from '@/lib/utils';

const categories: ProductCategory[] = [
  'whey',
  'creatine',
  'bcaa',
  'bar',
  'shaker',
  'coffee',
  'drink',
  'supplement'
];

const inputClass =
  'h-9 rounded-lg border-border bg-surface px-3 text-sm focus-visible:ring-primary/30';
const selectClass =
  'h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-sm text-foreground outline-none focus:border-primary';

interface FormState {
  name: string;
  brand: string;
  category: ProductCategory;
  price: string;
  costPrice: string;
  stock: string;
  alertThreshold: string;
  unit: string;
  active: boolean;
}

function initialState(product: Product | null): FormState {
  return {
    name: product?.name ?? '',
    brand: product?.brand ?? '',
    category: product?.category ?? 'whey',
    price: product ? String(product.price) : '',
    costPrice: product ? String(product.costPrice) : '',
    stock: product ? String(product.stock) : '0',
    alertThreshold: product ? String(product.alertThreshold) : '5',
    unit: product?.unit ?? 'unité',
    active: product?.active ?? true
  };
}

export function AdminProductPanel({
  open,
  onOpenChange,
  product
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
}) {
  const t = useTranslations('admin.shop');
  const tCategory = useTranslations('shopPage.category');
  const {toast} = useToast();
  const [form, setForm] = useState<FormState>(() => initialState(product));
  const [busy, setBusy] = useState(false);


  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({...current, [key]: value}));

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    try {
await saveProduct({
        id: product?.id,
        name: form.name,
        brand: form.brand,
        category: form.category,
        price: Number(form.price) || 0,
        cost: Number(form.costPrice) || 0,
        costPrice: Number(form.costPrice) || 0,
        stock: Number(form.stock) || 0,
        alertThreshold: Number(form.alertThreshold) || 0,
        unit: form.unit.trim() || 'unité',
        active: form.active
      });
      toast({title: t('productSaved'), variant: 'success'});
      onOpenChange(false);
    } catch {
      toast({title: t('productError'), variant: 'destructive'});
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[min(94vw,460px)] overflow-y-auto">
        <DialogTitle className="pe-8 font-display text-2xl font-extrabold uppercase tracking-wide">
          {product ? t('editTitle') : t('addTitle')}
        </DialogTitle>
        <DialogDescription className="mt-1 text-xs text-muted-foreground">
          {t('formDesc')}
        </DialogDescription>
        <form onSubmit={submit} className="mt-5 space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <label className="col-span-2 block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('name')}</span>
              <Input
                data-testid="product-name"
                value={form.name}
                onChange={(event) => set('name', event.target.value)}
                className={inputClass}
                required
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('brand')}</span>
              <Input
                value={form.brand}
                onChange={(event) => set('brand', event.target.value)}
                className={inputClass}
                required
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('category')}</span>
              <select
                value={form.category}
                onChange={(event) => set('category', event.target.value as ProductCategory)}
                className={selectClass}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {tCategory(category)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('price')} (DT)</span>
              <Input
                type="number"
                min={1}
                value={form.price}
                onChange={(event) => set('price', event.target.value)}
                className={inputClass}
                required
              />
            </label>
<label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('cost')} (DT)</span>
              <Input
                type="number"
                min={0}
                value={form.costPrice}
                onChange={(event) => set('costPrice', event.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('stock')}</span>
              <Input
                type="number"
                min={0}
                value={form.stock}
                disabled={Boolean(product)}
                onChange={(event) => set('stock', event.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('threshold')}</span>
              <Input
                type="number"
                min={0}
                value={form.alertThreshold}
                onChange={(event) => set('alertThreshold', event.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('unit')}</span>
              <Input
                value={form.unit}
                onChange={(event) => set('unit', event.target.value)}
                className={inputClass}
              />
            </label>
            <label className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3 py-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {t('active')}
              </span>
              <Switch
                checked={form.active}
                onCheckedChange={(checked) => set('active', checked)}
              />
            </label>
          </div>
          {product ? (
            <p className="rounded-lg border border-border bg-surface px-3 py-2 text-[10px] text-muted-foreground">
              {t('stockHint')}
            </p>
          ) : null}
          <Button
            type="submit"
            className={cn('w-full')}
            disabled={busy}
            data-testid="product-save"
          >
            {busy ? t('saving') : t('save')}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}

