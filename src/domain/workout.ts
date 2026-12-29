export interface Workout {
  id: string;
  date: string;
  exercise: string;
  sets: number;
  reps: number;
  weight: number;
  notes: string;
}

export type WorkoutDraft = Omit<Workout, 'id'>;

export function localDate(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  if (y < 1900 || y > 2100) return false;
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

const boundedInt = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

export function parseWorkout(value: unknown): Workout | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  if (typeof v.id !== 'string' || !v.id.trim() || v.id.length > 100 ||
      !validDate(v.date) || typeof v.exercise !== 'string' ||
      !v.exercise.trim() || v.exercise.trim().length > 80 ||
      !boundedInt(v.sets, 1, 50) || !boundedInt(v.reps, 1, 300) ||
      typeof v.weight !== 'number' || !Number.isFinite(v.weight) ||
      v.weight < 0 || v.weight > 1000 ||
      typeof v.notes !== 'string' || v.notes.length > 240) return null;
  return { id: v.id, date: v.date, exercise: v.exercise.trim(), sets: v.sets,
    reps: v.reps, weight: Math.round(v.weight * 100) / 100, notes: v.notes.trim() };
}

export function createWorkout(draft: WorkoutDraft, id: string): Workout {
  const workout = parseWorkout({ ...draft, id });
  if (!workout) throw new Error('Check the exercise, date, sets, reps and weight.');
  return workout;
}

export function volume(workout: Workout): number {
  return workout.sets * workout.reps * workout.weight;
}

/** Copies logged working values into a new, editable draft for today. Notes are not carried over. */
export function repeatWorkout(workout: Workout, today = localDate()): WorkoutDraft {
  return { exercise: workout.exercise, date: today, sets: workout.sets,
    reps: workout.reps, weight: workout.weight, notes: '' };
}
