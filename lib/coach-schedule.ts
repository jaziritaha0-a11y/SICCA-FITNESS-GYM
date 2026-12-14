import type {Coach} from '@/lib/data';

export interface ScheduleDay {
  index: number;
  slots: string[];
}

function hashCoach(id: string) {
  return id.split('').reduce((total, char) => total + char.charCodeAt(0), 0);
}

export function coachSchedule(coach: Coach): ScheduleDay[] {
  const seed = hashCoach(coach.id);
  return Array.from({length: 7}, (_, index) => {
    const restDay = (seed + index) % 7 === 0;
    if (restDay) return {index, slots: []};

    const morningStart = 8 + ((seed + index) % 3);
    const eveningStart = 17 + ((seed + index) % 2);
    return {
      index,
      slots: [
        `${String(morningStart).padStart(2, '0')}:00 — ${String(morningStart + 2).padStart(2, '0')}:00`,
        `${String(eveningStart).padStart(2, '0')}:00 — ${String(eveningStart + 2).padStart(2, '0')}:00`
      ]
    };
  });
}
