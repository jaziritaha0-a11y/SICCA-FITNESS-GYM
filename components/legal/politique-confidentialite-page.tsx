'use client';

import {useTranslations} from 'next-intl';
import {SectionTitle} from '@/components/ui/section-title';
import {PolitiqueConfidentialiteContent} from './politique-confidentialite';

interface PolitiqueConfidentialitePageProps {
  dataCollectedList: string[];
  purposesList: string[];
  retentionList: string[];
}

export function PolitiqueConfidentialitePage({
  dataCollectedList,
  purposesList,
  retentionList
}: PolitiqueConfidentialitePageProps) {
  const t = useTranslations('legal.privacyPolicy');

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden border-b border-border">
        <div className="ambient-grid absolute inset-0 opacity-50" aria-hidden />
        <div
          className="absolute -top-52 start-1/3 size-[560px] rounded-full bg-primary/20 blur-[150px]"
          aria-hidden
        />
        <div
          className="absolute -bottom-40 end-0 size-[360px] rounded-full bg-primary/10 blur-[120px]"
          aria-hidden
        />

        <div className="container relative py-16 sm:py-20 lg:py-24">
          <div className="max-w-3xl mx-auto text-center animate-fade-up">
            <SectionTitle
              eyebrow={t('eyebrow')}
              title={t('title')}
              description={t('description')}
            />
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 lg:py-24">
        <div className="container max-w-4xl">
          <PolitiqueConfidentialiteContent
            dataCollectedList={dataCollectedList}
            purposesList={purposesList}
            retentionList={retentionList}
          />
        </div>
      </section>
    </div>
  );
}