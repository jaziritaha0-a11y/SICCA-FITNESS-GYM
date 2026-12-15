'use client';

import {useTranslations} from 'next-intl';
import {User, Globe, Scale, Users, Clock, Shield, Cookie, RefreshCw, Mail} from 'lucide-react';

interface PolitiqueConfidentialiteContentProps {
  dataCollectedList: string[];
  purposesList: string[];
  retentionList: string[];
}

export function PolitiqueConfidentialiteContent({
  dataCollectedList,
  purposesList,
  retentionList
}: PolitiqueConfidentialiteContentProps) {
  const t = useTranslations('legal.privacyPolicy');

  const today = new Date().toLocaleDateString('fr-FR', {year: 'numeric', month: 'long', day: 'numeric'});

  const sections = [
    {
      icon: User,
      title: t('controller'),
      content: <p>{t('controllerText')}</p>
    },
    {
      icon: Globe,
      title: t('dataCollected'),
      content: <LegalList items={dataCollectedList} />
    },
    {
      icon: Scale,
      title: t('purposes'),
      content: <LegalList items={purposesList} />
    },
    {
      icon: Scale,
      title: t('legalBasis'),
      content: <p>{t('legalBasisText')}</p>
    },
    {
      icon: Users,
      title: t('recipients'),
      content: <p>{t('recipientsText')}</p>
    },
    {
      icon: Clock,
      title: t('retention'),
      content: <LegalList items={retentionList} />
    },
    {
      icon: Shield,
      title: t('rights'),
      content: <p>{t('rightsText')}</p>
    },
    {
      icon: Shield,
      title: t('security'),
      content: <p>{t('securityText')}</p>
    },
    {
      icon: Cookie,
      title: t('cookies'),
      content: <p>{t('cookiesText')}</p>
    },
    {
      icon: RefreshCw,
      title: t('updates'),
      content: <p>{t('updatesText')}</p>
    },
    {
      icon: Mail,
      title: t('contact'),
      content: <p>{t('contactText')}</p>
    }
  ];

  return (
    <div className="space-y-10">
      <div className="text-right text-sm text-muted-foreground/70 mb-8">
        {t('lastUpdated', {date: today})}
      </div>
      <p className="text-muted-foreground leading-relaxed text-lg">{t('intro')}</p>
      {sections.map((section, index) => (
        <div
          key={index}
          className="group flex gap-6 p-6 rounded-xl border border-border/50 bg-background/50 transition-all hover:border-primary/30 hover:shadow-glow-sm"
        >
          <div className="flex shrink-0 items-start mt-1">
            <section.icon className="size-6 text-primary/80" aria-hidden />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-lg font-bold uppercase tracking-tight text-foreground group-hover:text-primary transition-colors">
              {section.title}
            </h3>
            <div className="mt-2 text-muted-foreground leading-relaxed">
              {section.content}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function LegalList({items}: {items: string[]}) {
  return (
    <ul className="list-disc list-inside space-y-2 text-muted-foreground leading-relaxed">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}