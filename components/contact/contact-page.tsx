'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {
  Banknote,
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send
} from 'lucide-react';
import {PageHeader} from '@/components/sections/page-header';
import {Button} from '@/components/ui/button';
import {Card} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {useToast} from '@/components/ui/toast';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {repository} from '@/lib/data';
import {whatsappUrl} from '@/lib/whatsapp';

export function ContactPage() {
  const t = useTranslations('contactPage');
  const locale = useLocale();
  const data = useDemoData();
  const {toast} = useToast();
  const settings = data.settings;
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({name: '', phone: '', question: ''});

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.question.trim()) {
      toast({title: t('required'), variant: 'destructive'});
      return;
    }

    setSubmitting(true);
    try {
      await repository.chatQuestions.create({
        id: `chat-${Date.now()}`,
        question: form.question.trim(),
        locale: locale === 'ar' ? 'ar' : 'fr',
        status: 'new',
        createdAt: new Date().toISOString(),
        memberName: form.name.trim(),
        phone: form.phone.trim()
      });
      toast({
        title: t('success'),
        description: t('successDesc'),
        variant: 'success'
      });
      setForm({name: '', phone: '', question: ''});
    } catch {
      toast({
        title: t('error'),
        description: t('errorDesc'),
        variant: 'destructive'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const contactItems = [
    {
      title: t('whatsappTitle'),
      description: t('whatsappDesc'),
      value: settings.whatsapp,
      href: whatsappUrl(settings.whatsapp, t('whatsappTitle')),
      icon: MessageCircle
    },
    {
      title: t('callTitle'),
      description: t('callDesc'),
      value: settings.phone,
      href: `tel:${settings.phone.replace(/\s/g, '')}`,
      icon: Phone
    },
    {
      title: t('emailTitle'),
      description: t('emailDesc'),
      value: settings.email,
      href: `mailto:${settings.email}`,
      icon: Mail
    },
    {
      title: t('addressTitle'),
      description: settings.address[locale === 'ar' ? 'ar' : 'fr'],
      value: t('mapTitle'),
      href: '#map',
      icon: MapPin
    }
  ];

  return (
    <>
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} description={t('description')} />

      <section className="container py-10 sm:py-14">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr] lg:items-start">
          <Card glow className="p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-md border border-primary/30 bg-primary/10 text-primary">
                <Send className="size-5" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-extrabold uppercase leading-none tracking-wide">
                  {t('formTitle')}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">{t('formDesc')}</p>
              </div>
            </div>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="text-xs font-semibold">
                    {t('name')}
                  </label>
                  <Input
                    id="contact-name"
                    value={form.name}
                    onChange={(event) =>
                      setForm((current) => ({...current, name: event.target.value}))
                    }
                    placeholder={t('namePlaceholder')}
                    autoComplete="name"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="contact-phone" className="text-xs font-semibold">
                    {t('phone')}
                  </label>
                  <Input
                    id="contact-phone"
                    value={form.phone}
                    onChange={(event) =>
                      setForm((current) => ({...current, phone: event.target.value}))
                    }
                    placeholder={t('phonePlaceholder')}
                    inputMode="tel"
                    autoComplete="tel"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-question" className="text-xs font-semibold">
                  {t('question')}
                </label>
                <textarea
                  id="contact-question"
                  value={form.question}
                  onChange={(event) =>
                    setForm((current) => ({...current, question: event.target.value}))
                  }
                  placeholder={t('questionPlaceholder')}
                  required
                  rows={5}
                  className="w-full rounded-md border border-input bg-surface px-4 py-3 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground/70 hover:border-border focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                <Send />
                {submitting ? t('sending') : t('submit')}
              </Button>
              <p className="text-center text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                {t('cashDesc')}
              </p>
            </form>
          </Card>

          <div className="space-y-4">
            {contactItems.map((item) => (
              <a
                key={item.title}
                href={item.href}
                target={item.href.startsWith('http') ? '_blank' : undefined}
                rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
                className="group flex items-start gap-4 rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/40"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <item.icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-bold uppercase tracking-wide">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                  <p className="mt-2 truncate text-sm font-semibold text-primary group-hover:underline">
                    {item.value}
                  </p>
                </div>
              </a>
            ))}

            <Card className="p-5">
              <div className="flex items-center gap-2">
                <Clock3 className="size-4 text-primary" />
                <h3 className="font-display text-lg font-bold uppercase tracking-wide">
                  {t('hoursTitle')}
                </h3>
              </div>
              <ul className="mt-3 space-y-2 text-xs">
                {settings.hours.map((entry) => (
                  <li
                    key={entry.days[locale === 'ar' ? 'ar' : 'fr']}
                    className="flex items-center justify-between gap-3 border-b border-border/60 pb-2 last:border-0 last:pb-0"
                  >
                    <span className="text-muted-foreground">
                      {entry.days[locale === 'ar' ? 'ar' : 'fr']}
                    </span>
                    <span className="font-semibold">
                      {entry.hours[locale === 'ar' ? 'ar' : 'fr']}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="overflow-hidden" id="map">
              <div className="relative h-44 bg-surface">
                <div className="ambient-grid absolute inset-0 opacity-70" aria-hidden />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,hsl(var(--primary)/0.2),transparent_60%)]" aria-hidden />
                <div className="absolute inset-x-0 top-1/2 h-px bg-primary/20" aria-hidden />
                <div className="absolute inset-y-0 left-1/3 w-px bg-primary/20" aria-hidden />
                <div className="absolute inset-y-0 right-1/4 w-px bg-primary/20" aria-hidden />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="flex size-11 items-center justify-center rounded-full border border-primary/40 bg-background text-primary shadow-glow-sm">
                    <MapPin className="size-5" />
                  </span>
                  <p className="mt-2 font-display text-lg font-bold uppercase tracking-wide">
                    SICCA FITNESS
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Tunis
                  </p>
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-display text-lg font-bold uppercase tracking-wide">
                  {t('mapTitle')}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">{t('mapDesc')}</p>
                <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                  <Mail className="size-3.5 text-primary" />
                  {settings.email}
                </div>
                <div className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground">
                  <Banknote className="size-3.5 text-primary" />
                  {t('cashDesc')}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </>
  );
}
