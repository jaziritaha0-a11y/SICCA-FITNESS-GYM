'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {
  ArrowRight,
  CheckCheck,
  Globe2,
  Inbox,
  MessageCircle,
  Search,
  Send,
  UserRound
} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle
} from '@/components/ui/dialog';
import {Input} from '@/components/ui/input';
import {useToast} from '@/components/ui/toast';
import {formatDate} from '@/lib/booking';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {updateQuestion} from '@/lib/admin/actions';
import type {AdminSession} from '@/lib/admin/session';
import type {ChatQuestion} from '@/lib/data/types';
import {whatsappUrl} from '@/lib/whatsapp';
import {cn, formatNumber} from '@/lib/utils';
import {AdminEmpty, AdminPanel, PanelHeader} from './admin-panel';

const statusVariant = {
  new: 'warning',
  forwarded: 'default',
  handled: 'success'
} as const;

export function AdminQuestions({session}: {session: AdminSession}) {
  const t = useTranslations('admin.questions');
  const locale = useLocale();
  const data = useDemoData();
  const {toast} = useToast();
  const [filter, setFilter] = useState(session.role === 'coach' ? 'forwarded' : 'all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<ChatQuestion | null>(null);
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const coachView = session.role === 'coach';
  const current =
    data.chatQuestions.find((question) => question.id === selected?.id) ?? selected;
  const questions = data.chatQuestions
    .filter((question) => {
      if (coachView && question.status === 'new') return false;
      if (filter !== 'all' && question.status !== filter) return false;
      const haystack = `${question.question} ${question.memberName ?? ''} ${question.phone ?? ''}`.toLowerCase();
      return haystack.includes(query.trim().toLowerCase());
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const count = (status: ChatQuestion['status']) =>
    data.chatQuestions.filter(
      (question) =>
        question.status === status && (!coachView || status !== 'new')
    ).length;

  const openQuestion = (question: ChatQuestion) => {
    setSelected(question);
    setAnswer(question.answer ?? '');
  };

  const markForwarded = async () => {
    if (!current) return;
    setBusy(true);
    try {
      await updateQuestion(current.id, {status: 'forwarded'});
      toast({title: t('forwardedToast'), variant: 'success'});
    } catch {
      toast({title: t('actionError'), variant: 'destructive'});
    } finally {
      setBusy(false);
    }
  };

  const markHandled = async () => {
    if (!current) return;
    if (!answer.trim()) {
      toast({title: t('answerRequired'), variant: 'destructive'});
      return;
    }
    setBusy(true);
    try {
      await updateQuestion(current.id, {
        status: 'handled',
        answer: answer.trim()
      });
      toast({title: t('handledToast'), variant: 'success'});
      setSelected(null);
    } catch {
      toast({title: t('actionError'), variant: 'destructive'});
    } finally {
      setBusy(false);
    }
  };

  const reopen = async () => {
    if (!current) return;
    setBusy(true);
    try {
      await updateQuestion(current.id, {status: 'new'});
      toast({title: t('reopenedToast'), variant: 'success'});
    } catch {
      toast({title: t('actionError'), variant: 'destructive'});
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-primary">
          {t('eyebrow')}
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
          {coachView ? t('coachTitle') : t('title')}
        </h1>
        <p className="mt-1 max-w-2xl text-xs text-muted-foreground sm:text-sm">
          {coachView ? t('coachDesc') : t('description')}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          {label: t('newCount'), value: count('new'), icon: Inbox, tone: 'text-warning'},
          {label: t('forwardedCount'), value: count('forwarded'), icon: Send, tone: 'text-primary'},
          {label: t('handledCount'), value: count('handled'), icon: CheckCheck, tone: 'text-success'}
        ].map((metric) => (
          <AdminPanel key={metric.label} className="flex items-center gap-3 p-4">
            <span className={cn('flex size-9 items-center justify-center rounded-lg bg-surface', metric.tone)}>
              <metric.icon className="size-4" />
            </span>
            <div>
              <p className="font-display text-2xl font-extrabold leading-none">
                {formatNumber(metric.value, locale)}
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {metric.label}
              </p>
            </div>
          </AdminPanel>
        ))}
      </div>

      <AdminPanel>
        <PanelHeader
          title={t('inbox')}
          subtitle={t('inboxDesc', {count: questions.length})}
          action={<MessageCircle className="size-4 text-muted-foreground" />}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 p-3">
          <div className="flex flex-wrap gap-1">
            {[
              ...(coachView ? [] : [['all', t('all')]]),
              ['new', t('new')],
              ['forwarded', t('forwarded')],
              ['handled', t('handled')]
            ].map(([value, label]) => (
              <Button
                key={value}
                type="button"
                size="sm"
                variant={filter === value ? 'default' : 'ghost'}
                onClick={() => setFilter(value)}
              >
                {label}
              </Button>
            ))}
          </div>
          <div className="relative min-w-44 flex-1 sm:max-w-64">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('searchPlaceholder')}
              className="h-8 ps-9 text-xs"
            />
          </div>
        </div>

        {questions.length === 0 ? (
          <AdminEmpty label={t('empty')} />
        ) : (
          <div className="divide-y divide-border/60">
            {questions.map((question) => (
              <button
                key={question.id}
                type="button"
                onClick={() => openQuestion(question)}
                data-testid={`question-${question.id}`}
                className="flex w-full items-start gap-3 px-4 py-3 text-start transition-colors hover:bg-surface/60"
              >
                <span
                  className={cn(
                    'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg',
                    question.status === 'new'
                      ? 'bg-warning/10 text-warning'
                      : question.status === 'forwarded'
                        ? 'bg-primary/10 text-primary'
                        : 'bg-success/10 text-success'
                  )}
                >
                  {question.status === 'new' ? (
                    <Inbox className="size-4" />
                  ) : question.status === 'forwarded' ? (
                    <Send className="size-4" />
                  ) : (
                    <CheckCheck className="size-4" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={statusVariant[question.status]}>
                      {question.status === 'new'
                        ? t('new')
                        : question.status === 'forwarded'
                          ? t('forwarded')
                          : t('handled')}
                    </Badge>
                    <Badge variant="outline">{question.locale.toUpperCase()}</Badge>
                    {question.source ? (
                      <Badge variant="outline">
                        {question.source === 'chatbot' ? t('chatbot') : t('contact')}
                      </Badge>
                    ) : null}
                    <span className="ms-auto text-[9px] uppercase tracking-[0.08em] text-muted-foreground">
                      {formatDate(question.createdAt.slice(0, 10), locale)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed">{question.question}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
                    <UserRound className="size-3" />
                    {question.memberName ?? t('visitor')}
                    {question.phone ? ` · ${question.phone}` : ''}
                  </p>
                </div>
                <ArrowRight className="flip-rtl mt-2 size-3.5 shrink-0 text-muted-foreground" />
              </button>
            ))}
          </div>
        )}
      </AdminPanel>

      <Dialog
        open={Boolean(current)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-w-lg">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={current ? statusVariant[current.status] : 'outline'}>
              {current
                ? current.status === 'new'
                  ? t('new')
                  : current.status === 'forwarded'
                    ? t('forwarded')
                    : t('handled')
                : ''}
            </Badge>
            <Badge variant="outline">
              <Globe2 className="size-3" />
              {current?.locale.toUpperCase()}
            </Badge>
            {current?.source ? (
              <Badge variant="outline">
                {current.source === 'chatbot' ? t('chatbot') : t('contact')}
              </Badge>
            ) : null}
            <span className="ms-auto text-[10px] text-muted-foreground">
              {current ? formatDate(current.createdAt.slice(0, 10), locale) : ''}
            </span>
          </div>
          <DialogTitle className="mt-1 text-lg normal-case tracking-normal">
            {current?.memberName ?? t('visitor')}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {current?.phone ?? t('noPhone')}
          </DialogDescription>
          <div className="rounded-lg border border-border bg-surface p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              {t('question')}
            </p>
            <p className="mt-1 text-sm leading-relaxed">{current?.question}</p>
          </div>
          <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <span>{t('answer')}</span>
            <textarea
              dir={current?.locale === 'ar' ? 'rtl' : 'ltr'}
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              className="min-h-24 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
              placeholder={t('answerPlaceholder')}
            />
          </label>
          <DialogFooter className="flex-wrap">
            {current?.status === 'new' ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => void markForwarded()}
                disabled={busy}
              >
                <Send />
                {t('forward')}
              </Button>
            ) : null}
            {current && current.status !== 'new' ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => void reopen()}
                disabled={busy}
              >
                {t('reopen')}
              </Button>
            ) : null}
            {current?.phone ? (
              <Button asChild variant="outline">
                <a
                  href={whatsappUrl(
                    current.phone,
                    answer || `${t('whatsappPrefix')} ${current.question}`
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle />
                  WhatsApp
                </a>
              </Button>
            ) : null}
            <Button
              type="button"
              onClick={() => void markHandled()}
              disabled={busy}
              data-testid="question-handle"
            >
              <CheckCheck />
              {t('markHandled')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
