import type {DemoData, DemoMetrics} from './types';
import {DEMO_TODAY_ISO} from './seed';

function weightedAverageCost(data: DemoData, productId: string): number {
  const purchases = data.purchases
    .filter((p) => p.status === 'received')
    .flatMap((p) => p.lines.filter((line) => line.productId === productId));
  if (purchases.length === 0) return 0;
  const totalQty = purchases.reduce((sum, line) => sum + line.quantity, 0);
  const totalCost = purchases.reduce((sum, line) => sum + line.quantity * line.unitCost, 0);
  return totalQty > 0 ? totalCost / totalQty : 0;
}

function productMargins(data: DemoData): Array<{productId: string; name: string; margin: number; marginPercent: number}> {
  return data.products
    .filter((p) => p.active)
    .map((product) => {
      const avgCost = weightedAverageCost(data, product.id);
      const margin = product.price - avgCost;
      const marginPercent = product.price > 0 ? (margin / product.price) * 100 : 0;
      return {
        productId: product.id,
        name: product.name,
        margin: Math.round(margin * 100) / 100,
        marginPercent: Math.round(marginPercent * 10) / 10
      };
    })
    .sort((a, b) => b.margin - a.margin);
}

function shopMargin(data: DemoData, key: string): number {
  const orders = data.orders.filter(
    (order) => order.status === 'picked_up' && order.createdAt.startsWith(key)
  );
  let totalMargin = 0;
  for (const order of orders) {
    for (const item of order.items) {
      const avgCost = weightedAverageCost(data, item.productId);
      totalMargin += (item.unitPrice - avgCost) * item.quantity;
    }
  }
  return Math.round(totalMargin * 100) / 100;
}

function purchaseCostConsumed(data: DemoData, key: string): number {
  const orders = data.orders.filter(
    (order) => order.status === 'picked_up' && order.createdAt.startsWith(key)
  );
  let totalCost = 0;
  for (const order of orders) {
    for (const item of order.items) {
      const avgCost = weightedAverageCost(data, item.productId);
      totalCost += avgCost * item.quantity;
    }
  }
  return Math.round(totalCost * 100) / 100;
}

function monthlyExpenses(data: DemoData, key: string): number {
  return data.expenses
    .filter((expense) => expense.date.startsWith(key))
    .reduce((sum, expense) => sum + expense.amount, 0);
}

function monthlyProfit(data: DemoData, key: string): {
  revenue: number;
  purchaseCost: number;
  expenses: number;
  profit: number;
} {
  const today = new Date(`${DEMO_TODAY_ISO}T12:00:00.000Z`);
  const todayIso = today.toISOString().slice(0, 10);
  const planById = new Map(data.plans.map((plan) => [plan.id, plan]));
  const active = data.members.filter(
    (member) =>
      member.startDate <= todayIso &&
      member.endDate >= todayIso &&
      member.status !== 'expired'
  );
  const subscriptionRevenue = active.reduce(
    (sum, member) => sum + (planById.get(member.planId)?.priceMonthly ?? 0),
    0
  );
  const shopRevenue = data.orders
    .filter((order) => order.status === 'picked_up' && order.createdAt.startsWith(key))
    .reduce((sum, order) => sum + order.total, 0);
  const externalRevenue = data.bookings
    .filter((booking) => booking.status === 'confirmed' && booking.type === 'external_coach' && booking.date.startsWith(key))
    .reduce((sum, booking) => sum + booking.price, 0);
  const serviceRevenue = data.bookings
    .filter((booking) => booking.status === 'confirmed' && booking.type === 'slot' && booking.date.startsWith(key))
    .reduce((sum, booking) => sum + booking.price, 0);
  const revenue = subscriptionRevenue + shopRevenue + externalRevenue + serviceRevenue;
  const purchaseCost = purchaseCostConsumed(data, key);
  const expenses = monthlyExpenses(data, key);
  const profit = revenue - purchaseCost - expenses;
  return {
    revenue: Math.round(revenue * 100) / 100,
    purchaseCost,
    expenses,
    profit: Math.round(profit * 100) / 100
  };
}

function breakevenRevenue(data: DemoData, key: string): number {
  const fixedExpenses = data.expenses
    .filter((e) => e.date.startsWith(key) && e.category !== 'marketing')
    .reduce((sum, e) => sum + e.amount, 0);
  const avgMarginPercent = productMargins(data).length
    ? productMargins(data).reduce((sum, m) => sum + m.marginPercent, 0) / productMargins(data).length
    : 0;
  const shopRevenueCurrent = data.orders
    .filter((o) => o.status === 'picked_up' && o.createdAt.startsWith(key))
    .reduce((sum, o) => sum + o.total, 0);
  if (avgMarginPercent <= 0 || shopRevenueCurrent === 0) return fixedExpenses;
  const shopMarginRate = avgMarginPercent / 100;
  const subscriptionRevenueCurrent = monthlyProfit(data, key).revenue;
  const externalRevenue = data.bookings
    .filter((booking) => booking.status === 'confirmed' && booking.type === 'external_coach' && booking.date.startsWith(key))
    .reduce((sum, booking) => sum + booking.price, 0);
  const serviceRevenue = data.bookings
    .filter((booking) => booking.status === 'confirmed' && booking.type === 'slot' && booking.date.startsWith(key))
    .reduce((sum, booking) => sum + booking.price, 0);
  const otherRevenue = externalRevenue + serviceRevenue;
  const variableCostCoverage = subscriptionRevenueCurrent + otherRevenue;
  const remainingFixed = Math.max(0, fixedExpenses - variableCostCoverage);
  return Math.round((remainingFixed / shopMarginRate + variableCostCoverage) * 100) / 100;
}

export function computeMetrics(data: DemoData): DemoMetrics {
  const activeMembers = data.members.filter((member) => member.status === 'active');
  const planById = new Map(data.plans.map((plan) => [plan.id, plan]));
  const monthPrefix = DEMO_TODAY_ISO.slice(0, 7);
  const paidOrders = data.orders.filter((order) => order.status === 'picked_up');
  const monthOrders = paidOrders.filter((order) =>
    order.createdAt.startsWith(monthPrefix)
  );
  const shopRevenue = monthOrders.reduce((sum, order) => sum + order.total, 0);
  const subscriptionRevenue = activeMembers.reduce((sum, member) => {
    const plan = planById.get(member.planId);
    return sum + (plan?.priceMonthly ?? 0);
  }, 0);

  const distribution = data.plans.map((plan) => {
    const count = activeMembers.filter((member) => member.planId === plan.id).length;
    return {
      planId: plan.id,
      name: plan.name,
      count,
      revenue: count * plan.priceMonthly
    };
  });

  const margins = productMargins(data);
  const topProducts = margins
    .filter((m) => m.margin > 0)
    .slice(0, 5)
    .map((m) => ({productId: m.productId, name: m.name, margin: m.margin}));
  const currentProfit = monthlyProfit(data, monthPrefix);
  const breakeven = breakevenRevenue(data, monthPrefix);

  return {
    activeMembers: activeMembers.length,
    totalMembers: data.members.length,
    activeCoaches: data.coaches.filter((coach) => coach.status === 'active').length,
    spaces: data.spaces.filter((space) => space.active).length,
    products: data.products.filter((product) => product.active).length,
    lowStockProducts: data.products.filter(
      (product) => product.stock <= product.alertThreshold
    ).length,
    openOrders: data.orders.filter((order) => order.status === 'to_pickup').length,
    pendingBookings: data.bookings.filter((booking) => booking.status === 'pending')
      .length,
    monthlyRevenue: subscriptionRevenue + shopRevenue,
    shopRevenue,
    newQuestions: data.chatQuestions.filter((question) => question.status === 'new')
      .length,
    planDistribution: distribution,
    monthlyProfit: currentProfit.profit,
    monthlyExpenses: currentProfit.expenses,
    monthlyPurchaseCost: currentProfit.purchaseCost,
    shopMargin: shopMargin(data, monthPrefix),
    productMargins: margins,
    topProfitableProducts: topProducts,
    breakevenRevenue: breakeven
  };
}
