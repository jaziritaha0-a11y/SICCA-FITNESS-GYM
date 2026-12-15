'use client';

import {useState} from 'react';
import {useTranslations, useLocale} from 'next-intl';
import {Printer, X} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@/components/ui/table';
import {Badge} from '@/components/ui/badge';
import {formatCurrency} from '@/lib/utils';
import {formatDate} from '@/lib/booking';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {AdminPanel, PanelHeader} from './admin-panel';
import {removeReceipt} from '@/lib/admin/actions';
import {useToast} from '@/components/ui/toast';

const typeTranslationKeys: Record<'subscription' | 'shop' | 'external_coach', 'typeSubscription' | 'typeShop' | 'typeExternalCoach'> = {
  subscription: 'typeSubscription',
  shop: 'typeShop',
  external_coach: 'typeExternalCoach'
};

export function AdminReceipts() {
  const t = useTranslations('admin');
  const tNav = useTranslations('admin.nav');
  const tReceipts = useTranslations('admin.receipts');
  const {toast} = useToast();
  const data = useDemoData();
  const locale = useLocale();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'subscription' | 'shop' | 'external_coach'>('all');
  const [filterLocale, setFilterLocale] = useState<'all' | 'fr' | 'ar'>('all');
  const [selectedReceipt, setSelectedReceipt] = useState<typeof data.receipts[0] | null>(null);
  const [printing, setPrinting] = useState(false);

  const filteredReceipts = data.receipts
    .filter((r) => {
      if (search && !r.number.toLowerCase().includes(search.toLowerCase()) &&
          !r.customerName.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterType !== 'all' && r.type !== filterType) return false;
      if (filterLocale !== 'all' && r.locale !== filterLocale) return false;
      return true;
    })
    .sort((a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime());

  const handlePrint = async (receipt: typeof data.receipts[0]) => {
    setSelectedReceipt(receipt);
    setPrinting(true);
    await new Promise((resolve) => setTimeout(resolve, 100));
    window.print();
    setPrinting(false);
    setSelectedReceipt(null);
  };

  const handleRemove = async (receiptId: string) => {
    if (confirm(tReceipts('deleteConfirm'))) {
      try {
        await removeReceipt(receiptId);
        toast({title: tReceipts('deleted'), variant: 'success'});
      } catch {
        toast({title: tReceipts('deleteError'), variant: 'destructive'});
      }
    }
  };

  const renderReceipt = (receipt: typeof data.receipts[0]) => {
    const isAr = locale === 'ar' || receipt.locale === 'ar';
    const title = isAr ? tReceipts('receiptTitleAr') : tReceipts('receiptTitleFr');

    return (
      <div className="max-w-md mx-auto print:block hidden">
        <div className="rounded-lg border border-border bg-white p-6">
          <div className="mb-6 text-center">
            <div className="mb-2 flex size-16 items-center justify-center rounded-full border-2 border-primary mx-auto">
              <span className="font-display text-xl font-extrabold text-primary">S</span>
            </div>
            <h2 className="font-display text-lg font-bold">{title}</h2>
            <p className="text-sm text-muted-foreground">SICCA FITNESS</p>
          </div>

          <div className="mb-4 grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="font-medium">{isAr ? tReceipts('receiptNumber') : tReceipts('receiptNumber')}</span>
              <p>{receipt.number}</p>
            </div>
            <div>
              <span className="font-medium">{isAr ? tReceipts('dateAr') : tReceipts('dateFr')}</span>
              <p>{formatDate(receipt.issuedAt, locale)}</p>
            </div>
            <div>
              <span className="font-medium">{isAr ? tReceipts('customerAr') : tReceipts('customerFr')}</span>
              <p>{receipt.customerName}</p>
            </div>
            <div>
              <span className="font-medium">{isAr ? tReceipts('phoneAr') : tReceipts('phoneFr')}</span>
              <p>{receipt.customerPhone}</p>
            </div>
          </div>

          <div className="mb-4 rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface">
                  <th className="p-2 text-left">{isAr ? tReceipts('descriptionAr') : tReceipts('descriptionFr')}</th>
                  <th className="p-2 text-center">{isAr ? tReceipts('quantityAr') : tReceipts('quantityFr')}</th>
                  <th className="p-2 text-right">{isAr ? tReceipts('unitPriceAr') : tReceipts('unitPriceFr')}</th>
                  <th className="p-2 text-right">{isAr ? tReceipts('totalAr') : tReceipts('totalFr')}</th>
                </tr>
              </thead>
              <tbody>
                {receipt.items.map((item, index) => (
                  <tr key={index} className="border-t border-border">
                    <td className="p-2">{item.label}</td>
                    <td className="p-2 text-center">{item.quantity}</td>
                    <td className="p-2 text-right">{formatCurrency(item.unitPrice, locale)}</td>
                    <td className="p-2 text-right font-medium">{formatCurrency(item.total, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mb-4 flex justify-between text-lg">
            <span className="font-medium">{isAr ? tReceipts('totalAr') : tReceipts('totalFr')}</span>
            <span className="font-bold">{formatCurrency(receipt.total, locale)}</span>
          </div>

          <div className="mb-4 text-sm text-muted-foreground">
            <p>{isAr ? tReceipts('paymentMethodAr') : tReceipts('paymentMethodFr')}: {isAr ? tReceipts('cashAr') : tReceipts('cashFr')}</p>
            <p>{isAr ? tReceipts('issuedByAr') : tReceipts('issuedByFr')}: {receipt.issuedBy}</p>
          </div>

          <div className="text-center text-sm text-muted-foreground">
            <p>{isAr ? tReceipts('thankYouAr') : tReceipts('thankYouFr')}</p>
            <p className="mt-1">{isAr ? tReceipts('disclaimerAr') : tReceipts('disclaimerFr')}</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <AdminPanel>
      <PanelHeader title={tNav('receipts')} subtitle={tReceipts('description')} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <Input
          placeholder={t('shell.searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <div className="flex items-center gap-2">
          <Select value={filterType} onValueChange={(value) => setFilterType(value as typeof filterType)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder={tReceipts('type')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tReceipts('allTypes')}</SelectItem>
              <SelectItem value="subscription">{tReceipts(typeTranslationKeys.subscription)}</SelectItem>
              <SelectItem value="shop">{tReceipts(typeTranslationKeys.shop)}</SelectItem>
              <SelectItem value="external_coach">{tReceipts(typeTranslationKeys.external_coach)}</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterLocale} onValueChange={(value) => setFilterLocale(value as typeof filterLocale)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder={tReceipts('locale')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tReceipts('allLanguages')}</SelectItem>
              <SelectItem value="fr">{tReceipts('langFr')}</SelectItem>
              <SelectItem value="ar">{tReceipts('langAr')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{tReceipts('number')}</TableHead>
            <TableHead>{tReceipts('type')}</TableHead>
            <TableHead>{tReceipts('customer')}</TableHead>
            <TableHead>{tReceipts('phone')}</TableHead>
            <TableHead className="text-right">{tReceipts('total')}</TableHead>
            <TableHead>{tReceipts('issuedAt')}</TableHead>
            <TableHead>{tReceipts('locale')}</TableHead>
            <TableHead className="text-right">{tReceipts('actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredReceipts.map((receipt) => (
            <TableRow key={receipt.id} data-testid={`receipt-row-${receipt.id}`}>
              <TableCell className="font-mono font-medium">{receipt.number}</TableCell>
              <TableCell>
                <Badge variant="secondary">{tReceipts(typeTranslationKeys[receipt.type as keyof typeof typeTranslationKeys])}</Badge>
              </TableCell>
              <TableCell>{receipt.customerName}</TableCell>
              <TableCell>{receipt.customerPhone}</TableCell>
              <TableCell className="text-right font-medium">{formatCurrency(receipt.total, locale)}</TableCell>
              <TableCell>{formatDate(receipt.issuedAt, locale)}</TableCell>
              <TableCell>
                <Badge variant="outline">{receipt.locale.toUpperCase()}</Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    data-testid={`receipt-print-${receipt.id}`}
                    onClick={() => handlePrint(receipt)}
                    disabled={printing}
                  >
                    <Printer className="mr-1.5 size-3.5" />
                    {tReceipts('print')}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleRemove(receipt.id)} className="text-destructive hover:text-destructive">
                    <X className="size-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
          {filteredReceipts.length === 0 && (
            <TableRow>
              <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                {tReceipts('noReceipts')}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {selectedReceipt && renderReceipt(selectedReceipt)}
    </AdminPanel>
  );
}