'use client';

import {useEffect, useState} from 'react';
import {Timer} from 'lucide-react';

export function useCountdown(target: string | undefined) {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    if (!target) return;
    const end = new Date(`${target}T23:59:59`).getTime();
    const update = () => setRemaining(Math.max(0, end - Date.now()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [target]);

  const total = Math.floor((remaining ?? 0) / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60
  };
}

export function ChallengeCountdown({
  endsAt,
  label,
  labels
}: {
  endsAt: string;
  label: string;
  labels: {days: string; hours: string; minutes: string; seconds: string};
}) {
  const countdown = useCountdown(endsAt);
  const parts = [
    {value: countdown.days, label: labels.days},
    {value: countdown.hours, label: labels.hours},
    {value: countdown.minutes, label: labels.minutes},
    {value: countdown.seconds, label: labels.seconds}
  ];

  return (
    <div>
      <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        <Timer className="size-3.5 text-primary" />
        {label}
      </div>
      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {parts.map((part) => (
          <div
            key={part.label}
            className="rounded-md border border-border bg-background/60 px-2 py-2 text-center"
          >
            <p className="font-display text-xl font-extrabold leading-none tabular-nums">
              {String(part.value).padStart(2, '0')}
            </p>
            <p className="mt-1 text-[8px] uppercase tracking-[0.1em] text-muted-foreground">
              {part.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
