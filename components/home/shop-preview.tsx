'use client';

import {useLocale, useTranslations} from 'next-intl';
import {ArrowRight, PackageCheck, ShoppingBag} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {SectionTitle} from '@/components/ui/section-title';
import {Reveal} from '@/components/motion/reveal';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {formatCurrency} from '@/lib/utils';

export function ShopPreview() {
  const t = useTranslations('home.shopPreview');
  const locale = useLocale();
  const data = useDemoData();
  const products = data.products
    .filter((product) => product.active && product.stock > 0)
    .slice(0, 4);

  return (
    <section className="border-y border-border bg-surface/30">
      <div className="section-shell">
        <SectionTitle
          eyebrow={t('eyebrow')}
          title={t('title')}
          description={t('description')}
          action={
            <Button asChild variant="outline">
              <Link href="/boutique">
                {t('cta')}
                <ArrowRight className="flip-rtl" />
              </Link>
            </Button>
          }
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product, index) => (
            <Reveal key={product.id} delay={index * 0.05}>
              <Link
                href="/boutique"
                className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card p-5 transition-all hover:-translate-y-1 hover:border-primary/40"
              >
                <div className="flex items-start justify-between">
                  <span className="flex size-11 items-center justify-center rounded-md border border-primary/25 bg-primary/10 text-primary">
                    <ShoppingBag className="size-5" />
                  </span>
                  <Badge variant="success">
                    <PackageCheck className="size-3" />
                    {t('stock')}
                  </Badge>
                </div>
                <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {product.brand}
                </p>
                <h3 className="mt-1 font-display text-lg font-bold uppercase leading-tight tracking-wide">
                  {product.name}
                </h3>
                <div className="mt-auto flex items-end justify-between border-t border-border pt-4">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    {t('from')}
                  </span>
                  <span className="font-display text-xl font-extrabold text-primary">
                    {formatCurrency(product.price, locale)}
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
