import { localDate, volume, type Workout } from './workout.ts';

export function summarize(workouts: Workout[]) {
  return {
    sessions: new Set(workouts.map(w => w.date)).size,
    sets: workouts.reduce((sum, w) => sum + w.sets, 0),
    volume: Math.round(workouts.reduce((sum, w) => sum + volume(w), 0) * 100) / 100,
    exercises: new Set(workouts.map(w => w.exercise.toLowerCase())).size,
  };
}

export function lastDays(count: number, now = new Date()): string[] {
  return Array.from({ length: count }, (_, index) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - count + 1 + index, 12);
    return localDate(day);
  });
}

export function lastSevenDays(now = new Date()): string[] { return lastDays(7, now); }

export function weeklyActivity(workouts: Workout[], now = new Date()) {
  return lastSevenDays(now).map(date => ({
    date,
    sets: workouts.filter(w => w.date === date).reduce((sum, w) => sum + w.sets, 0),
  }));
}

export type HistoryPeriod = 'all' | 'week' | 'month' | 'quarter';
export type HistorySort = 'recent' | 'oldest' | 'weight' | 'volume';

export function filterWorkouts(workouts: Workout[], query: string, period: HistoryPeriod | boolean,
  now = new Date(), sort: HistorySort = 'recent') {
  const selected = typeof period === 'boolean' ? (period ? 'week' : 'all') : period;
  const count = { week: 7, month: 30, quarter: 90 } as const;
  const start = selected === 'all' ? null : lastDays(count[selected], now)[0];
  const today = localDate(now);
  const term = query.trim().toLowerCase();
  return workouts.filter(w => (!start || (start <= w.date && w.date <= today)) &&
    (!term || w.exercise.toLowerCase().includes(term) || w.notes.toLowerCase().includes(term)))
    .sort((a, b) => {
      const recent = b.date.localeCompare(a.date);
      if (sort === 'oldest') return -recent;
      if (sort === 'weight') return b.weight - a.weight || recent;
      if (sort === 'volume') return volume(b) - volume(a) || recent;
      return recent;
    });
}
