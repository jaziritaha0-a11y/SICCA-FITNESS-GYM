'use client';

import Image from 'next/image';
import {useEffect, useState} from 'react';
import {Clock, MapPin, MessageCircle, Phone} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {FacebookIcon, InstagramIcon} from '@/components/icons/social';
import {Link} from '@/i18n/navigation';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {repository} from '@/lib/data';
import {DEFAULT_APP_SETTINGS} from '@/lib/data/default-settings';
import type {AppSettings} from '@/lib/data/types';
import {navItems} from './nav';
import type {Locale} from '@/i18n/routing';

export function Footer() {
  const t = useTranslations('footer');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');
  const locale = useLocale() as Locale;
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);

  useEffect(() => {
    let active = true;

    const load = () => {
      repository.settings
        .get()
        .then((value) => {
          if (active) setSettings(value);
        })
        .catch(() => undefined);
    };

    load();
    const unsubscribe = repository.subscribe(load);

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const whatsappUrl = `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`;

  return (
    <footer className="relative border-t border-border bg-surface/40">
      <div className="red-glow-line" aria-hidden />
      <div className="container grid gap-12 py-14 lg:grid-cols-[1.3fr_.8fr_1fr_1fr]">
        <div className="space-y-5">
          <Image
            src="/brand/sicca-logo.png"
            alt="SICCA FITNESS"
            width={1200}
            height={600}
            className="h-auto w-52 rounded-md mix-blend-lighten"
          />
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            {tCommon('tagline')} — {tCommon('cashOnly')}.
          </p>
          <Badge variant="outline">{tCommon('demo')}</Badge>
        </div>

        <div className="space-y-3">
          <h3 className="font-display text-sm font-bold uppercase tracking-[0.22em] text-foreground">
            {t('quickLinks')}
          </h3>
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  {tNav(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <h3 className="font-display text-sm font-bold uppercase tracking-[0.22em] text-foreground">
            {t('hoursTitle')}
          </h3>
          <ul className="space-y-3">
            {settings.hours.map((slot) => (
              <li key={slot.days.fr} className="flex items-start gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-medium">{slot.days[locale]}</p>
                  <p className="text-xs text-muted-foreground" dir="ltr">
                    {slot.hours[locale]}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <h3 className="font-display text-sm font-bold uppercase tracking-[0.22em] text-foreground">
            {t('contactTitle')}
          </h3>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{settings.address[locale]}</span>
            </li>
            <li className="flex items-start gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-primary" />
              <a href={`tel:${settings.phone.replace(/\s/g, '')}`} dir="ltr">
                {settings.phone}
              </a>
            </li>
          </ul>
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              {t('follow')}
            </p>
            <div className="flex items-center gap-2">
              <Button asChild variant="outline" size="icon">
                <a
                  href={settings.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                >
                  <InstagramIcon className="size-4" />
                </a>
              </Button>
              <Button asChild variant="outline" size="icon">
                <a
                  href={settings.facebook}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                >
                  <FacebookIcon className="size-4" />
                </a>
              </Button>
              <Button asChild variant="outline" size="icon">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp"
                >
                  <MessageCircle />
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-border/70">
        <div className="container flex flex-col gap-2 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>{t('rights')}</p>
          <p>{t('note')}</p>
        </div>
      </div>
    </footer>
  );
}
