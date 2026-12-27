import test from 'node:test';
import assert from 'node:assert/strict';
import { exportBackup, importBackup, loadWorkouts, mergeWorkouts, saveWorkouts, STORAGE_KEY } from '../src/domain/storage.ts';
import type { Workout } from '../src/domain/workout.ts';
const a: Workout = { id: 'a', exercise: 'Row', date: '2026-12-26', sets: 3, reps: 10, weight: 40, notes: '' };
test('backup round-trip and local persistence', () => {
  const map = new Map<string, string>();
  const store = { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => { map.set(k, v); } };
  assert.deepEqual(loadWorkouts(store), []);
  saveWorkouts(store, [a]);
  assert.deepEqual(loadWorkouts(store), [a]);
  assert.deepEqual(importBackup(exportBackup([a])), [a]);
  map.set(STORAGE_KEY, '{');
  assert.throws(() => loadWorkouts(store));
  assert.equal(map.get(STORAGE_KEY), '{');
});
test('rejects invalid versions, bad records and duplicate IDs', () => {
  assert.throws(() => importBackup('{"app":"Gym Tracker","version":2,"workouts":[]}'));
  assert.throws(() => exportBackup([a, a]));
  assert.throws(() => importBackup('{"app":"Gym Tracker","version":1,"workouts":[{}]}'));
});
test('merges safely, keeping existing records on ID collision', () => {
  const b = { ...a, id: 'b' };
  assert.deepEqual(mergeWorkouts([a], [{ ...a, weight: 100 }, b]), [a, b]);
});
