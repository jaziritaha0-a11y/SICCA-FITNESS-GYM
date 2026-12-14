'use client';

import {useEffect, useRef, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {
  ArrowRight,
  MessageCircle,
  Send,
  Sparkles,
  X
} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {Button} from '@/components/ui/button';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {repository} from '@/lib/data';
import {whatsappUrl} from '@/lib/whatsapp';
import {detectIntent, type ChatIntent} from '@/lib/chatbot';
import {reference} from '@/lib/booking';

type RichIntent = Exclude<ChatIntent, 'forward' | 'unknown'>;

interface Message {
  id: number;
  role: 'user' | 'assistant';
  text?: string;
  intent?: RichIntent | 'forward';
}

const LINKS: Record<RichIntent, string> = {
  pricing: '/formules',
  hours: '/contact',
  spaces: '/espaces',
  signup: '/formules',
  piscine: '/espaces/piscine',
  boxe: '/espaces/boxe',
  external: '/reservation',
  shop: '/boutique',
  challenges: '/challenges',
  coaches: '/coachs'
};

const SUGGESTIONS = [
  'pricing',
  'hours',
  'spaces',
  'signup',
  'piscine',
  'boxe',
  'external',
  'shop',
  'challenges'
] as const;

export function Chatbot() {
  const t = useTranslations('chatbot');
  const locale = useLocale();
  const data = useDemoData();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [recorded, setRecorded] = useState(false);
  const counter = useRef(0);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({block: 'end'});
  }, [messages, open]);

  const push = (message: Omit<Message, 'id'>) => {
    counter.current += 1;
    setMessages((current) => [...current, {...message, id: counter.current}]);
  };

  const forward = async (question: string) => {
    push({role: 'assistant', intent: 'forward', text: question});
    setRecorded(false);
    try {
      await repository.chatQuestions.create({
        id: reference('CHAT'),
        question,
        locale: locale === 'ar' ? 'ar' : 'fr',
        status: 'forwarded',
        createdAt: new Date().toISOString(),
        memberName: 'Chatbot',
        source: 'chatbot'
      });
      setRecorded(true);
    } catch {
      setRecorded(false);
    }
  };

  const send = (text: string) => {
    const question = text.trim();
    if (!question) return;
    push({role: 'user', text: question});
    setValue('');
    const intent = detectIntent(question);
    if (intent === 'forward' || intent === 'unknown') {
      void forward(question);
      return;
    }
    push({role: 'assistant', intent});
  };

  return (
    <div className="fixed bottom-4 end-4 z-40 flex flex-col items-end gap-3">
      {open ? (
        <div
          role="dialog"
          aria-label={t('title')}
          className="flex h-[min(72vh,560px)] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-panel"
        >
          <div className="relative overflow-hidden border-b border-border bg-card p-4">
            <div className="ambient-grid absolute inset-0 opacity-30" aria-hidden />
            <div className="relative flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary">
                <Sparkles className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-extrabold uppercase tracking-wide">
                  {t('title')}
                </p>
                <p className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-success" />
                  {t('subtitle')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t('close')}
                className="rounded-sm p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            <AssistantBubble>
              <p className="text-xs leading-relaxed">{t('greeting')}</p>
            </AssistantBubble>

            {messages.map((message) =>
              message.role === 'user' ? (
                <div key={message.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-lg rounded-ee-sm bg-primary px-3 py-2 text-xs text-primary-foreground">
                    <p className="mb-0.5 text-[9px] uppercase tracking-[0.12em] opacity-70">
                      {t('you')}
                    </p>
                    {message.text}
                  </div>
                </div>
              ) : message.intent === 'forward' ? (
                <AssistantBubble
                  key={message.id}
                  testId="chatbot-forward"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">
                    {t('forward.title')}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {t('forward.body')}
                  </p>
                  {recorded ? (
                    <p
                      data-testid="chatbot-recorded"
                      className="mt-2 text-[10px] font-semibold text-success"
                    >
                      {t('forward.recorded')}
                    </p>
                  ) : null}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button asChild size="sm">
                      <a
                        href={whatsappUrl(
                          data.settings.whatsapp,
                          t('forward.prefill', {question: message.text ?? ''})
                        )}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <MessageCircle />
                        {t('forward.whatsapp')}
                      </a>
                    </Button>
                    <Button asChild size="sm" variant="outline">
                      <Link href="/contact" onClick={() => setOpen(false)}>
                        {t('forward.contact')}
                      </Link>
                    </Button>
                  </div>
                </AssistantBubble>
              ) : message.intent ? (
                <AssistantBubble
                  key={message.id}
                  testId={`chatbot-response-${message.intent}`}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">
                    {t(`responses.${message.intent}.title`)}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {t(`responses.${message.intent}.body`)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button asChild size="sm">
                      <Link
                        href={LINKS[message.intent]}
                        onClick={() => setOpen(false)}
                      >
                        {t(`responses.${message.intent}.cta`)}
                        <ArrowRight className="flip-rtl" />
                      </Link>
                    </Button>
                    {message.intent === 'external' ? (
                      <Button asChild size="sm" variant="outline">
                        <a
                          href={whatsappUrl(
                            data.settings.whatsapp,
                            t('forward.prefill', {question: t('suggestions.external')})
                          )}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <MessageCircle />
                          WhatsApp
                        </a>
                      </Button>
                    ) : null}
                  </div>
                </AssistantBubble>
              ) : null
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-border p-3">
            <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
              {SUGGESTIONS.map((key) => (
                <button
                  key={key}
                  type="button"
                  data-testid={`chatbot-suggestion-${key}`}
                  onClick={() => send(t(`suggestions.${key}`))}
                  className="whitespace-nowrap rounded-full border border-border px-2.5 py-1 text-[10px] font-semibold text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                >
                  {t(`suggestions.${key}`)}
                </button>
              ))}
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                send(value);
              }}
              className="flex items-center gap-2"
            >
              <input
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder={t('placeholder')}
                aria-label={t('placeholder')}
                data-testid="chatbot-input"
                className="h-10 flex-1 rounded-md border border-input bg-background px-3 text-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              <Button
                type="submit"
                size="icon"
                className="size-10"
                aria-label={t('send')}
                data-testid="chatbot-send"
              >
                <Send className="flip-rtl" />
              </Button>
            </form>
          </div>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={open ? t('close') : t('open')}
        data-testid="chatbot-toggle"
        className="relative flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow transition-transform hover:scale-105"
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
        {!open ? (
          <span className="absolute -end-0.5 -top-0.5 size-3 rounded-full border-2 border-background bg-success" />
        ) : null}
      </button>
    </div>
  );
}

function AssistantBubble({
  children,
  testId
}: {
  children: React.ReactNode;
  testId?: string;
}) {
  return (
    <div className="flex justify-start">
      <div
        data-testid={testId}
        className="max-w-[92%] rounded-lg rounded-ss-sm border border-border bg-card px-3 py-2.5"
      >
        {children}
      </div>
    </div>
  );
}
