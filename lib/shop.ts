import {repository} from '@/lib/data';
import type {Order, OrderItem, Product} from '@/lib/data/types';
import {formatPhone, reference} from '@/lib/booking';

export class ShopError extends Error {
  code: 'validation' | 'stock' | 'not_found';

  constructor(code: ShopError['code'], message: string) {
    super(message);
    this.code = code;
  }
}

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export function stockStatus(product: Product): StockStatus {
  if (product.stock <= 0) return 'out_of_stock';
  if (product.stock <= product.alertThreshold) return 'low_stock';
  return 'in_stock';
}

export function productCategories(products: Product[]) {
  return [...new Set(products.map((product) => product.category))];
}

export async function checkoutOrder(input: {
  name: string;
  phone: string;
  pickupTime: string;
  items: Array<{productId: string; quantity: number}>;
}) {
  const name = input.name.trim();
  const phone = formatPhone(input.phone);
  if (!name || !phone) throw new ShopError('validation', 'invalid_fields');
  if (input.items.length === 0) throw new ShopError('validation', 'empty_cart');

  const data = await repository.snapshot();
  const orderItems: OrderItem[] = [];

  for (const line of input.items) {
    const product = data.products.find((item) => item.id === line.productId);
    if (!product || !product.active) {
      throw new ShopError('not_found', 'product_not_found');
    }
    if (line.quantity <= 0 || product.stock < line.quantity) {
      throw new ShopError('stock', 'insufficient_stock');
    }
    orderItems.push({
      productId: product.id,
      name: product.name,
      quantity: line.quantity,
      unitPrice: product.price
    });
  }

  const total = orderItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );
  const order: Order = {
    id: `ord-${reference('WEB')}`,
    customerName: name,
    phone,
    items: orderItems,
    total,
    status: 'to_pickup',
    paymentMethod: 'cash',
    pickupTime: input.pickupTime,
    createdAt: new Date().toISOString(),
    notes: `Retrait prévu à ${input.pickupTime}`
  };

  await repository.orders.create(order);
  for (const item of orderItems) {
    const product = data.products.find((entry) => entry.id === item.productId);
    if (!product) continue;
    await repository.products.update(product.id, {
      stock: product.stock - item.quantity
    });
    await repository.stockMovements.create({
      id: `mov-${reference('OUT')}`,
      productId: product.id,
      type: 'out',
      quantity: item.quantity,
      reason: `Commande ${order.id}`,
      createdAt: order.createdAt
    });
  }

  return order;
}

export async function cancelOrder(orderId: string) {
  const data = await repository.snapshot();
  const order = data.orders.find((item) => item.id === orderId);
  if (!order) throw new ShopError('not_found', 'order_not_found');
  if (order.status === 'cancelled') return order;
  if (order.status !== 'to_pickup') {
    throw new ShopError('validation', 'order_not_cancellable');
  }

  for (const item of order.items) {
    const product = data.products.find((entry) => entry.id === item.productId);
    if (!product) continue;
    await repository.products.update(product.id, {
      stock: product.stock + item.quantity
    });
    await repository.stockMovements.create({
      id: `mov-${reference('IN')}`,
      productId: product.id,
      type: 'in',
      quantity: item.quantity,
      reason: `Annulation ${order.id}`,
      createdAt: new Date().toISOString()
    });
  }

  return repository.orders.update(order.id, {status: 'cancelled'});
}

export function cartTotal(
  items: Array<{productId: string; quantity: number}>,
  products: Product[]
) {
  return items.reduce((sum, line) => {
    const product = products.find((item) => item.id === line.productId);
    return sum + (product ? product.price * line.quantity : 0);
  }, 0);
}
