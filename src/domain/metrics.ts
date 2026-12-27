import { localDate, volume, type Workout } from './workout.ts';

export function summarize(workouts: Workout[]) {
  return {
    sessions: new Set(workouts.map(w => w.date)).size,
    sets: workouts.reduce((sum, w) => sum + w.sets, 0),
    volume: Math.round(workouts.reduce((sum, w) => sum + volume(w), 0) * 100) / 100,
    exercises: new Set(workouts.map(w => w.exercise.toLowerCase())).size,
  };
}

export function lastSevenDays(now = new Date()): string[] {
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + index, 12);
    return localDate(day);
  });
}

export function weeklyActivity(workouts: Workout[], now = new Date()) {
  return lastSevenDays(now).map(date => ({
    date,
    sets: workouts.filter(w => w.date === date).reduce((sum, w) => sum + w.sets, 0),
  }));
}

export function filterWorkouts(workouts: Workout[], query: string, recentOnly: boolean, now = new Date()) {
  const days = new Set(lastSevenDays(now));
  const term = query.trim().toLowerCase();
  return workouts.filter(w => (!recentOnly || days.has(w.date)) &&
    (!term || w.exercise.toLowerCase().includes(term) || w.notes.toLowerCase().includes(term)))
    .sort((a, b) => b.date.localeCompare(a.date));
}
