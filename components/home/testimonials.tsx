import {useTranslations} from 'next-intl';
import {Quote, Star} from 'lucide-react';
import {SectionTitle} from '@/components/ui/section-title';
import {Reveal} from '@/components/motion/reveal';

interface Testimonial {
  quote: string;
  author: string;
  role: string;
}

export function Testimonials() {
  const t = useTranslations('home.testimonials');
  const items = t.raw('items') as Testimonial[];

  return (
    <section className="section-shell">
      <SectionTitle
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        align="center"
      />

      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        {items.map((item, index) => (
          <Reveal key={item.author} delay={index * 0.06}>
            <figure className="flex h-full flex-col rounded-xl border border-border bg-card p-6">
              <div className="flex items-center justify-between">
                <Quote className="size-7 text-primary" aria-hidden />
                <div className="flex gap-0.5" aria-hidden>
                  {Array.from({length: 5}).map((_, starIndex) => (
                    <Star
                      key={starIndex}
                      className="size-3.5 fill-primary text-primary"
                    />
                  ))}
                </div>
              </div>
              <blockquote className="mt-5 flex-1 text-sm leading-relaxed text-muted-foreground">
                “{item.quote}”
              </blockquote>
              <figcaption className="mt-6 border-t border-border pt-4">
                <p className="font-semibold">{item.author}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{item.role}</p>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
