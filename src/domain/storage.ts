import { parseWorkout, type Workout } from './workout.ts';

export const STORAGE_KEY = 'gym-tracker.workouts.v1';
export interface StorageLike { getItem(key: string): string | null; setItem(key: string, value: string): void; }

function parseRecords(value: unknown): Workout[] {
  if (!Array.isArray(value) || value.length > 10000) throw new Error('Invalid workout list.');
  const seen = new Set<string>();
  return value.map(item => {
    const record = parseWorkout(item);
    if (!record || seen.has(record.id)) throw new Error('Invalid or duplicate workout entry.');
    seen.add(record.id);
    return record;
  });
}

export function loadWorkouts(storage: StorageLike): Workout[] {
  const raw = storage.getItem(STORAGE_KEY);
  return raw === null ? [] : parseRecords(JSON.parse(raw));
}

export function saveWorkouts(storage: StorageLike, records: Workout[]): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(parseRecords(records)));
}

export function exportBackup(records: Workout[]): string {
  return JSON.stringify({ app: 'Gym Tracker', version: 1, workouts: parseRecords(records) }, null, 2);
}

export function importBackup(raw: string): Workout[] {
  if (raw.length > 5_000_000) throw new Error('Backup is too large.');
  const data: unknown = JSON.parse(raw);
  if (!data || typeof data !== 'object') throw new Error('Invalid backup.');
  const body = data as Record<string, unknown>;
  if (body.app !== 'Gym Tracker' || body.version !== 1) throw new Error('Unsupported backup format.');
  return parseRecords(body.workouts);
}

export function mergeWorkouts(existing: Workout[], incoming: Workout[]): Workout[] {
  const records = new Map(existing.map(record => [record.id, record]));
  for (const record of incoming) if (!records.has(record.id)) records.set(record.id, record);
  return parseRecords([...records.values()]);
}
