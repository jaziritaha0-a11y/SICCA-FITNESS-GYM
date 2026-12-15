'use client';

import React from 'react';
import {useTranslations} from 'next-intl';
import {RefreshCw, Play, LayoutDashboard, Menu} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Link} from '@/i18n/navigation';
import {DemoStep} from './demo-step';
import {repository} from '@/lib/data';

export function DemoPage() {
  const t = useTranslations('demo');
  const [resetting, setResetting] = React.useState(false);
  const [resetDone, setResetDone] = React.useState(false);

  const stepHome = useTranslations('demo.steps.home');
  const stepPlans = useTranslations('demo.steps.plans');
  const stepSpaces = useTranslations('demo.steps.spaces');
  const stepBooking = useTranslations('demo.steps.booking');
  const stepShop = useTranslations('demo.steps.shop');
  const stepChallenges = useTranslations('demo.steps.challenges');
  const stepChatbot = useTranslations('demo.steps.chatbot');
  const stepAdmin = useTranslations('demo.steps.admin');

  const steps = [
    {key: 'home', title: stepHome('title'), description: stepHome('description'), href: stepHome('href')},
    {key: 'plans', title: stepPlans('title'), description: stepPlans('description'), href: stepPlans('href')},
    {key: 'spaces', title: stepSpaces('title'), description: stepSpaces('description'), href: stepSpaces('href')},
    {key: 'booking', title: stepBooking('title'), description: stepBooking('description'), href: stepBooking('href')},
    {key: 'shop', title: stepShop('title'), description: stepShop('description'), href: stepShop('href')},
    {key: 'challenges', title: stepChallenges('title'), description: stepChallenges('description'), href: stepChallenges('href')},
    {key: 'chatbot', title: stepChatbot('title'), description: stepChatbot('description'), href: stepChatbot('href')},
    {key: 'admin', title: stepAdmin('title'), description: stepAdmin('description'), href: stepAdmin('href')}
  ];

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      await repository.resetDemo();
      setResetDone(true);
      setTimeout(() => setResetDone(false), 3000);
    } catch (error) {
      console.error('Failed to reset demo:', error);
    } finally {
      setResetting(false);
    }
  };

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
            <Badge variant="outline" className="border-primary/30 text-primary mb-6 inline-flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-primary shadow-glow-sm animate-pulse" />
              {t('eyebrow')}
            </Badge>

            <h1 className="font-display text-[3rem] font-extrabold uppercase leading-[0.88] tracking-tight sm:text-5xl xl:text-[4.5rem]">
              {t('title')}
            </h1>

            <p className="mt-6 max-w-2xl mx-auto text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t('description')}
            </p>

            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
              <Button size="lg" className="w-full sm:w-auto gap-2">
                <Play className="size-4" />
                {t('cta.start')}
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="w-full sm:w-auto gap-2"
              >
                <Link href="/admin">
                  <LayoutDashboard className="size-4" />
                  Aller à l&apos;admin
                </Link>
              </Button>
            </div>

            <p className="mt-8 text-xs text-muted-foreground/70">
              {t('footer')}
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 lg:py-24">
        <div className="container">
          <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
            {steps.map((step, index) => (
              <DemoStep
                key={step.key}
                step={step}
                index={index}
                isLast={index === steps.length - 1}
                onResetDemo={handleResetDemo}
              />
            ))}
          </div>

          <div className="mt-12">
            <hr className="w-full border-border" />
            <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Button
                asChild
                size="lg"
                className="w-full sm:w-auto gap-2"
              >
                <Link href="/admin">
                  <LayoutDashboard className="size-4" />
                  Console d&apos;administration
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={handleResetDemo}
                disabled={resetting}
                className="w-full sm:w-auto gap-2"
              >
                {resetting ? (
                  <>
                    <RefreshCw className="size-4 animate-spin" />
                    {t('cta.reset')}…
                  </>
                ) : resetDone ? (
                  <>
                    <Menu className="size-4" />
                    {t('cta.resetConfirm')}
                  </>
                ) : (
                  <>
                    <RefreshCw className="size-4" />
                    {t('cta.reset')}
                  </>
                )}
              </Button>
            </div>
            {resetDone && (
              <p className="mt-4 text-center text-sm text-success animate-fade-in">
                {t('cta.resetConfirm')}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}