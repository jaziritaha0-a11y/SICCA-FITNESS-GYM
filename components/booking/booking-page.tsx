'use client';

import {useTranslations} from 'next-intl';
import {CalendarCheck, UserRoundCheck} from 'lucide-react';
import {PageHeader} from '@/components/sections/page-header';
import {Tabs, TabsContent, TabsList, TabsTrigger} from '@/components/ui/tabs';
import {SlotBookingPanel} from '@/components/booking/slot-booking-panel';
import {ExternalCoachPanel} from '@/components/booking/external-coach-panel';

export function BookingPage({initialSpace}: {initialSpace?: string}) {
  const t = useTranslations('bookingPage');

  return (
    <>
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        aside={
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-border px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {t('phoneHint')}
            </span>
          </div>
        }
      />

      <section className="container py-10 sm:py-14">
        <Tabs defaultValue="slots">
          <TabsList className="h-auto w-full max-w-xl justify-start overflow-x-auto p-1.5">
            <TabsTrigger value="slots" className="flex-1 gap-2 px-2 sm:px-4">
              <CalendarCheck className="size-4 shrink-0" />
              {t('tabs.slots')}
            </TabsTrigger>
            <TabsTrigger value="external" className="flex-1 gap-2 px-2 sm:px-4">
              <UserRoundCheck className="size-4 shrink-0" />
              {t('tabs.external')}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="slots">
            <SlotBookingPanel initialSpace={initialSpace} />
          </TabsContent>
          <TabsContent value="external">
            <ExternalCoachPanel initialSpace={initialSpace} />
          </TabsContent>
        </Tabs>
      </section>
    </>
  );
}
