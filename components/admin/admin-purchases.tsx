'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {AlertTriangle, FileText, Loader2, Package, Plus, X} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@/components/ui/table';
import {Badge} from '@/components/ui/badge';
import {cn} from '@/lib/utils';
import {formatCurrency} from '@/lib/utils';
import {formatDate} from '@/lib/booking';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {AdminPanel, PanelHeader} from './admin-panel';
import {
  savePurchase,
  receivePurchase,
  cancelPurchase,
  saveSupplier,
  removeSupplier
} from '@/lib/admin/actions';
import {useToast} from '@/components/ui/toast';

const purchaseStatusLabels = {
  ordered: 'statusOrdered',
  received: 'statusReceived',
  cancelled: 'statusCancelled'
} as const;

export function AdminPurchases() {
  const t = useTranslations('admin');
  const tNav = useTranslations('admin.nav');
  const tPurchases = useTranslations('admin.purchases');
  const {toast} = useToast();
  const data = useDemoData();
  const [activeTab, setActiveTab] = useState<'suppliers' | 'purchases'>('suppliers');
  const [search, setSearch] = useState('');
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [showPurchaseForm, setShowPurchaseForm] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<typeof data.suppliers[0] | null>(null);
  const [supplierForm, setSupplierForm] = useState({
    name: '',
    contactName: '',
    phone: '',
    email: '',
    address: '',
    notes: ''
  });
  const [purchaseForm, setPurchaseForm] = useState({
    supplierId: '',
    lines: [] as Array<{productId: string; productName: string; quantity: number; unitCost: number}>,
    notes: ''
  });
  const [addingLine, setAddingLine] = useState(false);
  const [newLine, setNewLine] = useState({productId: '', quantity: 1, unitCost: 0});
  const [submitting, setSubmitting] = useState(false);

  const filteredSuppliers = data.suppliers.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.contactName.toLowerCase().includes(search.toLowerCase())
  );

  const filteredPurchases = data.purchases
    .filter((p) =>
      p.supplierName.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => new Date(b.orderedAt).getTime() - new Date(a.orderedAt).getTime());

  const reorderSuggestions = data.products
    .filter((p) => p.active && p.stock <= p.alertThreshold)
    .map((product) => {
      const purchases = data.purchases
        .filter((pur) => pur.status === 'received')
        .flatMap((pur) => pur.lines.filter((line) => line.productId === product.id));
      const avgCost = purchases.length > 0
        ? purchases.reduce((sum, line) => sum + line.quantity * line.unitCost, 0) /
          purchases.reduce((sum, line) => sum + line.quantity, 0)
        : product.costPrice;
      return {
        product,
        avgCost: Math.round(avgCost * 100) / 100,
        suggestedQty: Math.max(product.alertThreshold * 2 - product.stock, product.alertThreshold)
      };
    })
    .sort((a, b) => a.product.stock - b.product.stock);

  const totalPurchaseCost = purchaseForm.lines.reduce(
    (sum, line) => sum + line.quantity * line.unitCost,
    0
  );

  const handleSubmitSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingSupplier) {
        await saveSupplier({...supplierForm, id: editingSupplier.id});
        toast({title: tPurchases('supplierSaved'), variant: 'success'});
      } else {
        await saveSupplier(supplierForm);
        toast({title: tPurchases('supplierSaved'), variant: 'success'});
      }
      setShowSupplierForm(false);
      setEditingSupplier(null);
      setSupplierForm({name: '', contactName: '', phone: '', email: '', address: '', notes: ''});
    } catch {
      toast({title: tPurchases('supplierError'), variant: 'destructive'});
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitPurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await savePurchase(purchaseForm);
      toast({title: tPurchases('supplierSaved'), variant: 'success'});
      setShowPurchaseForm(false);
      setPurchaseForm({supplierId: '', lines: [], notes: ''});
    } catch {
      toast({title: tPurchases('purchaseError'), variant: 'destructive'});
    } finally {
      setSubmitting(false);
    }
  };

  const handleReceivePurchase = async (purchaseId: string) => {
    try {
      await receivePurchase(purchaseId);
      toast({title: tPurchases('purchaseReceived'), variant: 'success'});
    } catch {
      toast({title: tPurchases('purchaseError'), variant: 'destructive'});
    }
  };

  const handleCancelPurchase = async (purchaseId: string) => {
    try {
      await cancelPurchase(purchaseId);
      toast({title: tPurchases('purchaseReceived'), variant: 'success'});
    } catch {
      toast({title: tPurchases('purchaseError'), variant: 'destructive'});
    }
  };

  const handleRemoveSupplier = async (supplierId: string, name: string) => {
    if (confirm(tPurchases('removeSupplierDesc').replace('{name}', name))) {
      try {
        await removeSupplier(supplierId);
        toast({title: tPurchases('supplierSaved'), variant: 'success'});
      } catch {
        toast({title: tPurchases('supplierError'), variant: 'destructive'});
      }
    }
  };

  const addLine = () => {
    if (!newLine.productId || newLine.quantity <= 0 || newLine.unitCost <= 0) return;
    const product = data.products.find((p) => p.id === newLine.productId);
    if (!product) return;
    setPurchaseForm((prev) => ({
      ...prev,
      lines: [...prev.lines, {...newLine, productName: product.name}]
    }));
    setNewLine({productId: '', quantity: 1, unitCost: 0});
    setAddingLine(false);
  };

  const removeLine = (index: number) => {
    setPurchaseForm((prev) => ({
      ...prev,
      lines: prev.lines.filter((_, i) => i !== index)
    }));
  };

  const openEditSupplier = (supplier: typeof data.suppliers[0]) => {
    setEditingSupplier(supplier);
    setSupplierForm({
      name: supplier.name,
      contactName: supplier.contactName,
      phone: supplier.phone,
      email: supplier.email,
      address: supplier.address,
      notes: supplier.notes ?? ''
    });
    setShowSupplierForm(true);
  };

  const locale = useLocale();

  return (
    <AdminPanel>
      <PanelHeader title={tNav('purchases')} subtitle={tPurchases('description')} />
      <div className="mb-6 flex gap-4 border-b border-border">
        <button
          type="button"
          onClick={() => setActiveTab('suppliers')}
          data-testid="purchases-tab-suppliers"
          className={cn(
            'px-4 py-2 text-sm font-medium transition-colors rounded-t-lg',
            activeTab === 'suppliers'
              ? 'border-b-2 border-primary text-primary'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {tPurchases('suppliersTab')}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('purchases')}
          data-testid="purchases-tab-purchases"
          className={cn(
            'px-4 py-2 text-sm font-medium transition-colors rounded-t-lg',
            activeTab === 'purchases'
              ? 'border-b-2 border-primary text-primary'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {tPurchases('purchasesTab')}
        </button>
      </div>

      {activeTab === 'suppliers' && (
        <>
          <div className="mb-4 flex items-center justify-between gap-4">
            <Input
              placeholder={t('shell.searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-xs"
            />
            <Button onClick={() => { setEditingSupplier(null); setSupplierForm({name: '', contactName: '', phone: '', email: '', address: '', notes: ''}); setShowSupplierForm(true); }}>
              <Plus className="mr-2 size-4" />
              {tPurchases('addSupplier')}
            </Button>
          </div>

          {showSupplierForm && (
            <div className="mb-6 rounded-lg border border-border bg-surface p-6">
              <form onSubmit={handleSubmitSupplier} className="space-y-4">
                <h3 className="text-lg font-semibold">
                  {editingSupplier ? tPurchases('addSupplier') : tPurchases('addSupplier')}
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium">{tPurchases('supplierName')}</label>
                    <Input
                      value={supplierForm.name}
                      onChange={(e) => setSupplierForm({...supplierForm, name: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">{tPurchases('contactName')}</label>
                    <Input
                      value={supplierForm.contactName}
                      onChange={(e) => setSupplierForm({...supplierForm, contactName: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">{tPurchases('phone')}</label>
                    <Input
                      value={supplierForm.phone}
                      onChange={(e) => setSupplierForm({...supplierForm, phone: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">{tPurchases('email')}</label>
                    <Input
                      type="email"
                      value={supplierForm.email}
                      onChange={(e) => setSupplierForm({...supplierForm, email: e.target.value})}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-sm font-medium">{tPurchases('address')}</label>
                    <Input
                      value={supplierForm.address}
                      onChange={(e) => setSupplierForm({...supplierForm, address: e.target.value})}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-sm font-medium">{tPurchases('notes')}</label>
                    <Input
                      value={supplierForm.notes}
                      onChange={(e) => setSupplierForm({...supplierForm, notes: e.target.value})}
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setShowSupplierForm(false)}>
                    {t('settings.cancel')}
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
                    {t('settings.save')}
                  </Button>
                </div>
              </form>
            </div>
          )}

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tPurchases('supplierName')}</TableHead>
                <TableHead>{tPurchases('contactName')}</TableHead>
                <TableHead>{tPurchases('phone')}</TableHead>
                <TableHead>{tPurchases('email')}</TableHead>
                <TableHead className="text-right">{tPurchases('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSuppliers.map((supplier) => (
                <TableRow key={supplier.id}>
                  <TableCell className="font-medium">{supplier.name}</TableCell>
                  <TableCell>{supplier.contactName}</TableCell>
                  <TableCell>{supplier.phone}</TableCell>
                  <TableCell>{supplier.email}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditSupplier(supplier)}
                        aria-label={tPurchases('addSupplier')}
                      >
                        <FileText className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveSupplier(supplier.id, supplier.name)}
                        className="text-destructive hover:text-destructive"
                        aria-label={t('settings.danger')}
                      >
                        <X className="size-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredSuppliers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    {tPurchases('noSuppliers')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </>
      )}

      {activeTab === 'purchases' && (
        <>
          <div className="mb-4 flex items-center justify-between gap-4">
            <Input
              placeholder={t('shell.searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-xs"
            />
            <Button
              data-testid="purchase-add"
              onClick={() => { setPurchaseForm({supplierId: '', lines: [], notes: ''}); setShowPurchaseForm(true); }}
            >
              <Plus className="mr-2 size-4" />
              {tPurchases('addPurchase')}
            </Button>
          </div>

          {reorderSuggestions.length > 0 && (
            <div className="mb-6 rounded-lg border border-primary/30 bg-primary/10 p-4">
              <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary">
                <AlertTriangle className="size-4" />
                {tPurchases('reorderSuggestions')}
              </h4>
              <p className="mb-3 text-sm text-muted-foreground">{tPurchases('reorderDesc')}</p>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{tPurchases('productName')}</TableHead>
                    <TableHead>{tPurchases('currentStock')}</TableHead>
                    <TableHead>{tPurchases('alertThreshold')}</TableHead>
                    <TableHead>{tPurchases('suggestedQty')}</TableHead>
                    <TableHead className="text-right">{tPurchases('action')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reorderSuggestions.map((item) => (
                    <TableRow key={item.product.id}>
                      <TableCell className="font-medium">{item.product.name}</TableCell>
                      <TableCell>{item.product.stock}</TableCell>
                      <TableCell>{item.product.alertThreshold}</TableCell>
                      <TableCell>{item.suggestedQty}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setPurchaseForm({
                              supplierId: '',
                              lines: [{productId: item.product.id, productName: item.product.name, quantity: item.suggestedQty, unitCost: item.avgCost}],
                              notes: ''
                            });
                            setShowPurchaseForm(true);
                          }}
                        >
                          {tPurchases('createPurchaseFromSuggestion')}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {showPurchaseForm && (
            <div className="mb-6 rounded-lg border border-border bg-surface p-6">
              <form onSubmit={handleSubmitPurchase} className="space-y-4">
                <h3 className="text-lg font-semibold">{tPurchases('addPurchase')}</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium">{tPurchases('supplierName')}</label>
                    <Select value={purchaseForm.supplierId} onValueChange={(value) => setPurchaseForm({...purchaseForm, supplierId: value})}>
                      <SelectTrigger data-testid="purchase-supplier">
                        <SelectValue placeholder={tPurchases('supplierName')} />
                      </SelectTrigger>
                      <SelectContent>
                        {data.suppliers.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">{tPurchases('notes')}</label>
                    <Input
                      value={purchaseForm.notes}
                      onChange={(e) => setPurchaseForm({...purchaseForm, notes: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">{tPurchases('product')}</h4>
                    {purchaseForm.lines.length === 0 ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        data-testid="purchase-line-add"
                        onClick={() => setAddingLine(true)}
                      >
                        <Plus className="mr-2 size-4" />
                        {tPurchases('product')}
                      </Button>
                    ) : null}
                  </div>
                  {addingLine && (
                    <div className="grid gap-2 sm:grid-cols-4">
                      <Select value={newLine.productId} onValueChange={(value) => setNewLine({...newLine, productId: value})}>
                        <SelectTrigger data-testid="purchase-line-product">
                          <SelectValue placeholder={tPurchases('product')} />
                        </SelectTrigger>
                        <SelectContent>
                          {data.products.filter((p) => p.active).map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.name} ({p.category})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        data-testid="purchase-line-qty"
                        type="number"
                        min="1"
                        value={newLine.quantity}
                        onChange={(e) => setNewLine({...newLine, quantity: parseInt(e.target.value) || 1})}
                        placeholder={tPurchases('quantity')}
                      />
                      <Input
                        data-testid="purchase-line-cost"
                        type="number"
                        min="0"
                        step="0.01"
                        value={newLine.unitCost}
                        onChange={(e) => setNewLine({...newLine, unitCost: parseFloat(e.target.value) || 0})}
                        placeholder={tPurchases('unitCost')}
                      />
                      <div className="flex gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => setAddingLine(false)}>
                          {t('settings.cancel')}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          data-testid="purchase-line-confirm"
                          onClick={addLine}
                        >
                          <Plus className="mr-1 size-3.5" />
                          {tPurchases('product')}
                        </Button>
                      </div>
                    </div>
                  )}
                  {purchaseForm.lines.map((line, index) => (
                    <div key={index} className="flex items-center gap-2 rounded border border-border bg-background p-2">
                      <span className="flex-1 font-medium">{line.productName}</span>
                      <span className="text-sm text-muted-foreground">{tPurchases('quantity')}: {line.quantity}</span>
                      <span className="text-sm text-muted-foreground">{tPurchases('unitCost')}: {formatCurrency(line.unitCost, locale)}</span>
                      <span className="font-medium">{formatCurrency(line.quantity * line.unitCost, locale)}</span>
                      <Button variant="ghost" size="icon" onClick={() => removeLine(index)}>
                        <X className="size-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between border-t border-border pt-4">
                  <span className="font-semibold">{tPurchases('totalCost')}</span>
                  <span className="text-lg font-bold">{formatCurrency(totalPurchaseCost, locale)}</span>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setShowPurchaseForm(false)}>
                    {t('settings.cancel')}
                  </Button>
                  <Button
                    type="submit"
                    data-testid="purchase-save"
                    disabled={submitting || purchaseForm.lines.length === 0}
                  >
                    {submitting ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
                    {t('settings.save')}
                  </Button>
                </div>
              </form>
            </div>
          )}

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tPurchases('product')}</TableHead>
                <TableHead>{tPurchases('quantity')}</TableHead>
                <TableHead>{tPurchases('unitCost')}</TableHead>
                <TableHead>{tPurchases('totalCost')}</TableHead>
                <TableHead>{tPurchases('status')}</TableHead>
                <TableHead>{tPurchases('orderedAt')}</TableHead>
                <TableHead className="text-right">{tPurchases('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPurchases.map((purchase) => (
                <TableRow key={purchase.id}>
                  <TableCell>
                    <div className="font-medium">{purchase.supplierName}</div>
                    <div className="text-sm text-muted-foreground">
                      {purchase.lines.map((l) => l.productName).join(', ')}
                    </div>
                  </TableCell>
                  <TableCell>{purchase.lines.reduce((sum, l) => sum + l.quantity, 0)}</TableCell>
                  <TableCell>
                    {purchase.lines.length === 1
                      ? formatCurrency(purchase.lines[0].unitCost, locale)
                      : '—'}
                  </TableCell>
                  <TableCell className="font-medium">{formatCurrency(purchase.totalCost, locale)}</TableCell>
                  <TableCell>
                    <Badge variant={purchase.status === 'received' ? 'default' : purchase.status === 'ordered' ? 'secondary' : 'destructive'}>
                      {tPurchases(purchaseStatusLabels[purchase.status as keyof typeof purchaseStatusLabels])}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatDate(purchase.orderedAt, locale)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      {purchase.status === 'ordered' && (
                        <Button
                          variant="outline"
                          size="sm"
                          data-testid={`purchase-receive-${purchase.id}`}
                          onClick={() => handleReceivePurchase(purchase.id)}
                        >
                          <Package className="mr-1.5 size-3.5" />
                          {tPurchases('receivePurchase')}
                        </Button>
                      )}
                      {purchase.status === 'ordered' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCancelPurchase(purchase.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <X className="mr-1.5 size-3.5" />
                          {tPurchases('statusCancelled')}
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredPurchases.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                    {tPurchases('noPurchases')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </>
      )}
    </AdminPanel>
  );
}