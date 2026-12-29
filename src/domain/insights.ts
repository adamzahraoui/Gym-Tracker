import { volume, type Workout } from './workout.ts';

export interface ExerciseInsight {
  name: string;
  key: string;
  entries: number;
  days: number;
  sets: number;
  volume: number;
  maxWeight: number;
  lastDate: string;
}

export function exerciseKey(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

/** Summarize logged exercises; weight is the highest recorded working weight, not an estimated 1RM. */
export function exerciseInsights(workouts: readonly Workout[]): ExerciseInsight[] {
  const groups = new Map<string, { insight: ExerciseInsight; dates: Set<string> }>();
  for (const workout of workouts) {
    const key = exerciseKey(workout.exercise);
    const group = groups.get(key) ?? {
      insight: { key, name: workout.exercise.trim(), entries: 0, days: 0, sets: 0, volume: 0, maxWeight: 0, lastDate: workout.date },
      dates: new Set<string>(),
    };
    const result = group.insight;
    result.entries += 1;
    result.sets += workout.sets;
    result.volume += volume(workout);
    result.maxWeight = Math.max(result.maxWeight, workout.weight);
    if (workout.date > result.lastDate) {
      result.lastDate = workout.date;
      result.name = workout.exercise.trim();
    }
    group.dates.add(workout.date);
    groups.set(key, group);
  }
  return [...groups.values()].map(({ insight, dates }) => ({
    ...insight, days: dates.size, volume: Math.round(insight.volume * 100) / 100,
  })).sort((a, b) => b.lastDate.localeCompare(a.lastDate) || a.key.localeCompare(b.key));
}
