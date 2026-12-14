import type {CrowdLevel, CrowdOverride} from '@/lib/data/types';

function seeded(spaceId: string, hour: number, tick: number) {
  let hash = 2166136261;
  const input = `${spaceId}:${hour}:${tick}`;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) % 1000) / 1000;
}

function spaceIdentity(spaceId: string) {
  let hash = 2166136261;
  for (let index = 0; index < spaceId.length; index += 1) {
    hash ^= spaceId.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (((hash >>> 0) % 1000) / 1000 - 0.5) * 16;
}

export const CROWD_LEVEL_PERCENT: Record<CrowdLevel, number> = {
  low: 26,
  moderate: 55,
  high: 84
};

export function crowdPercent(
  spaceId: string,
  hour: number,
  tick = 0,
  override: CrowdOverride = 'auto'
) {
  if (override !== 'auto') {
    return CROWD_LEVEL_PERCENT[override];
  }

  const rush = Math.exp(-Math.pow(hour - 18.5, 2) / 4.5);
  const midday = Math.exp(-Math.pow(hour - 13, 2) / 10);
  const morning = Math.exp(-Math.pow(hour - 7, 2) / 6);
  const base = 6 + rush * 58 + midday * 16 + morning * 6;
  const noise = (seeded(spaceId, hour, tick) - 0.5) * 10;

  return Math.round(
    Math.min(96, Math.max(4, base + noise + spaceIdentity(spaceId)))
  );
}

export function occupancyPercent(spaceId: string, hour: number) {
  return crowdPercent(spaceId, hour);
}

export function occupancySeries(spaceId: string, from = 7, to = 22) {
  const points: Array<{hour: number; label: string; value: number}> = [];
  for (let hour = from; hour <= to; hour += 1) {
    points.push({
      hour,
      label: `${String(hour).padStart(2, '0')}:00`,
      value: crowdPercent(spaceId, hour)
    });
  }
  return points;
}

export function occupancyLevel(value: number): CrowdLevel {
  if (value < 40) return 'low';
  if (value < 72) return 'moderate';
  return 'high';
}
