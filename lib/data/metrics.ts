import type {DemoData, DemoMetrics} from './types';
import {DEMO_TODAY_ISO} from './seed';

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
    planDistribution: distribution
  };
}
