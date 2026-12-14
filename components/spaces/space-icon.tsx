import {
  Activity,
  Armchair,
  Coffee,
  Dumbbell,
  Flame,
  HeartPulse,
  Waves,
  type LucideIcon
} from 'lucide-react';
import type {Space} from '@/lib/data';

const icons: Record<Space['icon'], LucideIcon> = {
  dumbbell: Dumbbell,
  waves: Waves,
  flame: Flame,
  activity: Activity,
  coffee: Coffee,
  armchair: Armchair,
  'heart-pulse': HeartPulse
};

export function SpaceIcon({
  icon,
  className
}: {
  icon: Space['icon'];
  className?: string;
}) {
  const Icon = icons[icon] ?? Dumbbell;
  return <Icon className={className} aria-hidden />;
}
