'use client';

import {useTranslations} from 'next-intl';
import {
  CalendarCheck,
  MessageSquareText,
  ShoppingBag,
  Trophy,
  Waves
} from 'lucide-react';
import {PageHeader} from '@/components/sections/page-header';
import {Badge} from '@/components/ui/badge';
import {Card} from '@/components/ui/card';
import {Tabs, TabsContent, TabsList, TabsTrigger} from '@/components/ui/tabs';
import {useToast} from '@/components/ui/toast';
import {CrowdGauge} from '@/components/spaces/crowd-gauge';
import {AdminBookings} from '@/components/admin/admin-bookings';
import {AdminOrders} from '@/components/admin/admin-orders';
import {AdminChallenges} from '@/components/admin/admin-challenges';
import {AdminQuestions} from '@/components/admin/admin-questions';
import {repository} from '@/lib/data';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import type {CrowdOverride} from '@/lib/data/types';

const LEVELS: CrowdOverride[] = ['auto', 'low', 'moderate', 'high'];

export function AdminConsole({locale}: {locale: string}) {
  const t = useTranslations('admin');
  const {toast} = useToast();
  const data = useDemoData();
  const key = locale === 'ar' ? 'ar' : 'fr';
  const overrides = data.settings.crowdOverrides;
  const forced = Object.values(overrides).filter((value) => value !== 'auto').length;
  const openOrders = data.orders.filter((order) => order.status === 'to_pickup').length;

  const setOverride = async (spaceId: string, value: CrowdOverride) => {
    await repository.settings.update({
      crowdOverrides: {...overrides, [spaceId]: value}
    });
    toast({title: t('saved'), variant: 'success'});
  };

  const metrics = [
    {
      icon: CalendarCheck,
      label: t('metricBookings'),
      value: data.bookings.length
    },
    {icon: ShoppingBag, label: t('metricOrders'), value: openOrders},
    {icon: Trophy, label: t('metricEntries'), value: data.challengeEntries.length},
    {icon: MessageSquareText, label: t('metricQuestions'), value: data.chatQuestions.length},
    {icon: Waves, label: t('metricOverrides'), value: forced}
  ];

  return (
    <>
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        aside={<Badge variant="warning">{t('note')}</Badge>}
      />

      <section className="container py-8 sm:py-10">
        <Tabs defaultValue="overview">
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
            <TabsTrigger value="overview">{t('tabOverview')}</TabsTrigger>
            <TabsTrigger value="bookings">{t('tabBookings')}</TabsTrigger>
            <TabsTrigger value="orders">{t('tabOrders')}</TabsTrigger>
            <TabsTrigger value="challenges">{t('tabChallenges')}</TabsTrigger>
            <TabsTrigger value="questions">{t('tabQuestions')}</TabsTrigger>
            <TabsTrigger value="crowd">{t('tabCrowd')}</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {metrics.map((metric) => (
                <Card key={metric.label} className="p-4">
                  <div className="flex items-center justify-between">
                    <metric.icon className="size-4 text-primary" />
                    <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                      {t('all')}
                    </span>
                  </div>
                  <p className="mt-3 font-display text-3xl font-extrabold tabular-nums">
                    {metric.value}
                  </p>
                  <p className="text-xs text-muted-foreground">{metric.label}</p>
                </Card>
              ))}
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              <div>
                <h2 className="mb-2 font-display text-lg font-bold uppercase tracking-wide">
                  {t('recentBookings')}
                </h2>
                <AdminBookings
                  bookings={data.bookings}
                  spaces={data.spaces}
                  locale={locale}
                  limit={4}
                />
              </div>
              <div>
                <h2 className="mb-2 font-display text-lg font-bold uppercase tracking-wide">
                  {t('recentOrders')}
                </h2>
                <AdminOrders orders={data.orders} limit={4} />
              </div>
              <div>
                <h2 className="mb-2 font-display text-lg font-bold uppercase tracking-wide">
                  {t('recentEntries')}
                </h2>
                <AdminChallenges
                  entries={data.challengeEntries}
                  challenges={data.challenges}
                  locale={locale}
                  limit={4}
                />
              </div>
              <div>
                <h2 className="mb-2 font-display text-lg font-bold uppercase tracking-wide">
                  {t('recentQuestions')}
                </h2>
                <AdminQuestions
                  questions={data.chatQuestions}
                  locale={locale}
                  limit={4}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="bookings">
            <AdminBookings
              bookings={data.bookings}
              spaces={data.spaces}
              locale={locale}
            />
          </TabsContent>

          <TabsContent value="orders">
            <AdminOrders orders={data.orders} />
          </TabsContent>

          <TabsContent value="challenges">
            <AdminChallenges
              entries={data.challengeEntries}
              challenges={data.challenges}
              locale={locale}
            />
          </TabsContent>

          <TabsContent value="questions">
            <AdminQuestions questions={data.chatQuestions} locale={locale} />
          </TabsContent>

          <TabsContent value="crowd" className="space-y-4">
            <Card className="p-5">
              <h2 className="font-display text-xl font-extrabold uppercase tracking-wide">
                {t('crowdTitle')}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{t('crowdDesc')}</p>
            </Card>
            <div className="grid gap-3 lg:grid-cols-2">
              {data.spaces.map((space) => (
                <Card key={space.id} className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold">{space.name[key]}</p>
                    <Badge variant="outline">{space.capacity}</Badge>
                  </div>
                  <CrowdGauge
                    spaceId={space.id}
                    override={overrides[space.id] ?? 'auto'}
                    label={t('tabCrowd')}
                  />
                  <label className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-muted-foreground">{t('level')}</span>
                    <select
                      value={overrides[space.id] ?? 'auto'}
                      onChange={(event) =>
                        void setOverride(space.id, event.target.value as CrowdOverride)
                      }
                      data-testid={`crowd-override-${space.slug}`}
                      className="h-9 rounded-md border border-input bg-surface px-2 text-sm font-semibold focus:border-primary focus:outline-none"
                    >
                      {LEVELS.map((level) => (
                        <option key={level} value={level}>
                          {t(level)}
                        </option>
                      ))}
                    </select>
                  </label>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </section>
    </>
  );
}
