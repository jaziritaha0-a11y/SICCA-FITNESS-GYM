'use client';

import {useEffect, useState} from 'react';
import {useReducedMotion} from 'framer-motion';
import {useLocale} from 'next-intl';
import {formatNumber} from '@/lib/utils';

export function AnimatedNumber({
  value,
  kind = 'number',
  decimals = 0,
  className,
  ...props
}: {
  value: number;
  kind?: 'number' | 'currency' | 'percent';
  decimals?: number;
  className?: string;
} & React.HTMLAttributes<HTMLSpanElement>) {
  const locale = useLocale();
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : 0);

  useEffect(() => {
    if (reduced) {
      const frame = requestAnimationFrame(() => setDisplay(value));
      return () => cancelAnimationFrame(frame);
    }
    let frame = 0;
    const start = performance.now();
    const from = 0;
    const duration = 850;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (value - from) * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced, value]);

  const formatted = formatNumber(
    decimals > 0 ? Number(display.toFixed(decimals)) : Math.round(display),
    locale
  );
  const suffix =
    kind === 'currency' ? ' DT' : kind === 'percent' ? '%' : '';

  return (
    <span className={className} {...props}>
      {formatted}
      {suffix}
    </span>
  );
}
