'use client';

import {useTranslations} from 'next-intl';
import {Badge} from '@/components/ui/badge';
import {Card} from '@/components/ui/card';
import {formatDate} from '@/lib/booking';
import type {ChatQuestion} from '@/lib/data/types';

const statusVariant = {
  new: 'warning',
  forwarded: 'default',
  handled: 'success'
} as const;

export function AdminQuestions({
  questions,
  locale,
  limit
}: {
  questions: ChatQuestion[];
  locale: string;
  limit?: number;
}) {
  const t = useTranslations('admin');
  const tStatus = useTranslations('status');
  const rows = [...questions]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit ?? questions.length);

  return (
    <div className="space-y-2">
      {rows.length === 0 ? (
        <Card className="p-6 text-sm text-muted-foreground">{t('empty')}</Card>
      ) : (
        rows.map((question) => (
          <Card
            key={question.id}
            data-testid={`admin-question-${question.id}`}
            className="space-y-2 p-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={statusVariant[question.status]}>
                {tStatus(question.status)}
              </Badge>
              <Badge variant="outline">{question.locale.toUpperCase()}</Badge>
              {question.source ? (
                <Badge variant="outline">{t(question.source)}</Badge>
              ) : null}
              <span className="ms-auto text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {formatDate(question.createdAt.slice(0, 10), locale)}
              </span>
            </div>
            <p className="text-sm leading-relaxed">{question.question}</p>
            <p className="text-xs text-muted-foreground">
              {question.memberName ?? t('visitor')}
              {question.phone ? ` · ${question.phone}` : ''}
            </p>
          </Card>
        ))
      )}
    </div>
  );
}
