import type {DemoData, Member, Plan} from '@/lib/data/types';
import {DEMO_TODAY_ISO} from '@/lib/data/seed';

export type AdminPeriod = '7d' | '30d' | '6m';

export const PERIOD_DAYS: Record<AdminPeriod, number> = {
  '7d': 7,
  '30d': 30,
  '6m': 180
};

const DAY = 86_400_000;

export function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * DAY);
}

export function dateOnly(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function demoToday() {
  return new Date(`${DEMO_TODAY_ISO}T12:00:00.000Z`);
}

export function monthKey(date: Date) {
  return date.toISOString().slice(0, 7);
}

export function monthEnd(key: string) {
  const [year, month] = key.split('-').map(Number);
  return dateOnly(new Date(Date.UTC(year, month, 0, 12)));
}

export function daysBetween(startIso: string, endIso: string) {
  const start = new Date(`${startIso}T12:00:00.000Z`).getTime();
  const end = new Date(`${endIso}T12:00:00.000Z`).getTime();
  return Math.max(0, Math.ceil((end - start) / DAY));
}

function memberValue(member: Member, planById: Map<string, Plan>) {
  return planById.get(member.planId)?.priceMonthly ?? 0;
}

function activeAt(data: DemoData, dateIso: string) {
  return data.members.filter(
    (member) =>
      member.startDate <= dateIso &&
      member.endDate >= dateIso &&
      member.status !== 'expired'
  );
}

export function subscriptionRevenue(data: DemoData, atIso: string) {
  const planById = new Map(data.plans.map((plan) => [plan.id, plan]));
  return activeAt(data, atIso).reduce(
    (sum, member) => sum + memberValue(member, planById),
    0
  );
}

export function shopRevenue(data: DemoData, key: string) {
  return data.orders
    .filter(
      (order) =>
        order.status === 'picked_up' && order.createdAt.startsWith(key)
    )
    .reduce((sum, order) => sum + order.total, 0);
}

export function externalCoachRevenue(data: DemoData, key: string) {
  return data.bookings
    .filter(
      (booking) =>
        booking.status === 'confirmed' &&
        booking.type === 'external_coach' &&
        booking.date.startsWith(key)
    )
    .reduce((sum, booking) => sum + booking.price, 0);
}

export function serviceRevenue(data: DemoData, key: string) {
  return data.bookings
    .filter(
      (booking) =>
        booking.status === 'confirmed' &&
        booking.type === 'slot' &&
        booking.date.startsWith(key)
    )
    .reduce((sum, booking) => sum + booking.price, 0);
}

export function simulatedAttendance(data: DemoData, dateIso: string) {
  const weekday = new Date(`${dateIso}T12:00:00.000Z`).getUTCDay();
  const factors = [0.62, 0.88, 0.96, 0.92, 0.9, 0.98, 0.74];
  const active = data.members.filter((member) => member.status === 'active').length;
  const confirmed = data.bookings.filter(
    (booking) => booking.date === dateIso && booking.status === 'confirmed'
  ).length;
  return Math.round(active * 0.17 * factors[weekday] + confirmed * 1.5);
}

export function activitySeries(data: DemoData, period: AdminPeriod) {
  const today = demoToday();
  if (period === '6m') {
    return Array.from({length: 6}, (_, index) => {
      const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 5 + index, 1, 12));
      const key = monthKey(date);
      const lastDay = monthEnd(key);
      const days = period === '6m' ? 30 : PERIOD_DAYS[period];
      const total = Array.from({length: days}, (_, day) =>
        simulatedAttendance(data, dateOnly(addDays(new Date(`${lastDay}T12:00:00.000Z`), -day)))
      ).reduce((sum, value) => sum + value, 0);
      return {key, value: Math.round(total / days)};
    });
  }

  return Array.from({length: PERIOD_DAYS[period]}, (_, index) => {
    const date = dateOnly(addDays(today, index - (PERIOD_DAYS[period] - 1)));
    return {key: date, value: simulatedAttendance(data, date)};
  });
}

export function buildAdminAnalytics(data: DemoData, period: AdminPeriod) {
  const today = demoToday();
  const todayIso = dateOnly(today);
  const currentKey = monthKey(today);
  const previousDate = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 1, 15, 12));
  const previousKey = monthKey(previousDate);
  const currentSubscriptions = subscriptionRevenue(data, todayIso);
  const currentShop = shopRevenue(data, currentKey);
  const currentExternal = externalCoachRevenue(data, currentKey);
  const currentServices = serviceRevenue(data, currentKey);
  const monthlyRevenue = currentSubscriptions + currentShop + currentExternal + currentServices;
  const previousSubscriptions = subscriptionRevenue(data, monthEnd(previousKey));
  const previousRevenue =
    previousSubscriptions +
    shopRevenue(data, previousKey) +
    externalCoachRevenue(data, previousKey) +
    serviceRevenue(data, previousKey);
  const revenueChange =
    previousRevenue === 0
      ? 0
      : Math.round(((monthlyRevenue - previousRevenue) / previousRevenue) * 1000) / 10;
  const activeMembers = data.members.filter((member) => member.status === 'active');
  const distribution = data.plans
    .map((plan) => {
      const count = activeMembers.filter((member) => member.planId === plan.id).length;
      return {
        planId: plan.id,
        name: plan.name,
        count,
        revenue: count * plan.priceMonthly
      };
    })
    .sort((a, b) => b.revenue - a.revenue);
  const totalSubscriptionValue = distribution.reduce((sum, item) => sum + item.revenue, 0);
  const topPlan = distribution[0] ?? null;
  const previousDistribution = data.plans.map((plan) => ({
    planId: plan.id,
    count: activeAt(data, monthEnd(previousKey)).filter(
      (member) => member.planId === plan.id
    ).length
  }));
  const topPrevious =
    previousDistribution.find((item) => item.planId === topPlan?.planId)?.count ?? 0;
  const topPlanTrend =
    topPrevious === 0
      ? 100
      : Math.round(((topPlan!.count - topPrevious) / topPrevious) * 1000) / 10;
  const expiringSoon = activeMembers.filter((member) => {
    const days = daysBetween(todayIso, member.endDate);
    return member.endDate >= todayIso && days <= 7;
  });
  const newMembers = data.members.filter((member) =>
    member.startDate.startsWith(currentKey)
  ).length;
  const activity = activitySeries(data, period);
  const averageAttendance = Math.round(
    activity.reduce((sum, point) => sum + point.value, 0) / activity.length
  );
  const revenueByMonth = Array.from({length: 6}, (_, index) => {
    const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 5 + index, 15, 12));
    const key = monthKey(date);
    return {
      key,
      subscriptions: subscriptionRevenue(data, monthEnd(key)),
      shop: shopRevenue(data, key),
      services: externalCoachRevenue(data, key) + serviceRevenue(data, key)
    };
  });
  const lowStock = data.products.filter(
    (product) => product.stock <= product.alertThreshold
  );
  const pendingBookings = data.bookings.filter((booking) => booking.status === 'pending');
  const openOrders = data.orders.filter((order) => order.status === 'to_pickup');
  const newQuestions = data.chatQuestions.filter((question) => question.status === 'new');

  return {
    period,
    monthlyRevenue,
    previousRevenue,
    revenueChange,
    activeMembers: activeMembers.length,
    newMembers,
    expiringSoon: expiringSoon.length,
    expiringMembers: expiringSoon,
    averageAttendance,
    activity,
    distribution,
    totalSubscriptionValue,
    topPlan,
    topPlanTrend,
    revenueSources: [
      {key: 'subscriptions', value: currentSubscriptions},
      {key: 'shop', value: currentShop},
      {key: 'external', value: currentExternal}
    ],
    revenueByMonth,
    tasks: {
      pendingBookings: pendingBookings.length,
      openOrders: openOrders.length,
      lowStock: lowStock.length,
      expiring: expiringSoon.length
    },
    lowStock,
    pendingList: pendingBookings,
    openOrderList: openOrders,
    newQuestionList: newQuestions
  };
}

export type AdminAnalytics = ReturnType<typeof buildAdminAnalytics>;

export function coachMetrics(data: DemoData, coachId: string) {
  const bookings = data.bookings.filter(
    (booking) => booking.coachId === coachId && booking.status === 'confirmed'
  );
  const athletes = new Set(bookings.map((booking) => booking.memberId).filter(Boolean));
  const weekly = Array.from({length: 7}, (_, index) => {
    const date = dateOnly(addDays(demoToday(), index - 6));
    return {
      key: date,
      value: bookings.filter((booking) => booking.date === date).length
    };
  });
  return {
    sessions: bookings.length,
    athletes: athletes.size,
    satisfaction:
      Math.round((4.1 + ((bookings.length * 7 + athletes.size * 3) % 9) / 10) * 10) / 10,
    weekly
  };
}
