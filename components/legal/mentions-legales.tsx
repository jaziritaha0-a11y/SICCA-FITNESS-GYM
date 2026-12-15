'use client';

import {useTranslations} from 'next-intl';
import {Scale, Server, FileText, Shield, Link2, Mail, Phone, MapPin, Gavel} from 'lucide-react';

export function MentionsLegalesContent() {
  const t = useTranslations('legal.mentionsLegales');

  const sections = [
    {
      icon: Scale,
      title: t('publisher'),
      content: (
        <div className="space-y-2">
          <p className="font-semibold">{t('publisherName')}</p>
          <p className="flex items-center gap-2 text-sm"><MapPin className="size-4" />{t('publisherAddress')}</p>
          <p className="flex items-center gap-2 text-sm"><Phone className="size-4" />{t('publisherPhone')}</p>
          <p className="flex items-center gap-2 text-sm"><Mail className="size-4" />{t('publisherEmail')}</p>
        </div>
      )
    },
    {
      icon: FileText,
      title: t('director'),
      content: <p>{t('directorName')}</p>
    },
    {
      icon: Server,
      title: t('host'),
      content: (
        <div className="space-y-2">
          <p className="font-semibold">{t('hostName')}</p>
          <p className="text-sm">{t('hostAddress')}</p>
        </div>
      )
    },
    {
      icon: Shield,
      title: t('intellectualProperty'),
      content: <p>{t('intellectualPropertyText')}</p>
    },
    {
      icon: Shield,
      title: t('personalData'),
      content: <p>{t('personalDataText')}</p>
    },
    {
      icon: FileText,
      title: t('cookies'),
      content: <p>{t('cookiesText')}</p>
    },
    {
      icon: Link2,
      title: t('links'),
      content: <p>{t('linksText')}</p>
    },
    {
      icon: Gavel,
      title: t('jurisdiction'),
      content: <p>{t('jurisdictionText')}</p>
    },
    {
      icon: Mail,
      title: t('contact'),
      content: <p>{t('contactText')}</p>
    }
  ];

  return (
    <div className="space-y-10">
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