import test from 'node:test';
import assert from 'node:assert/strict';
import { filterWorkouts, lastSevenDays, summarize, weeklyActivity } from '../src/domain/metrics.ts';
import type { Workout } from '../src/domain/workout.ts';
const a: Workout = { id: 'a', exercise: 'Bench', date: '2026-12-27', sets: 3, reps: 10, weight: 50, notes: 'Slow tempo' };
const b = { ...a, id: 'b', exercise: 'bench', date: '2026-12-20', sets: 2 };
const now = new Date(2026, 11, 27, 12);
test('counts distinct training days and case-insensitive exercises', () => {
  assert.deepEqual(summarize([a,b]), { sessions: 2, sets: 5, volume: 2500, exercises: 1 });
});
test('uses seven local calendar days and excludes older activity', () => {
  const days = lastSevenDays(now);
  assert.equal(days.length, 7);
  assert.equal(days[0], '2026-12-21');
  assert.equal(days[6], '2026-12-27');
  assert.equal(weeklyActivity([a,b],now).reduce((n,d)=>n+d.sets,0),3);
});
test('searches title or notes and applies the date filter', () => {
  assert.deepEqual(filterWorkouts([b,a],'TEMPO',true,now),[a]);
  assert.deepEqual(filterWorkouts([b,a],'bench',false,now),[a,b]);
  assert.deepEqual(filterWorkouts([a],'squat',false,now),[]);
});

test('supports rolling thirty- and ninety-day windows without future records', () => {
  const future = { ...a, id: 'future', date: '2026-12-28' };
  const monthEdge = { ...a, id: 'edge', date: '2026-11-28' };
  const older = { ...a, id: 'old', date: '2026-10-01' };
  const all = [future, monthEdge, older, a];
  assert.deepEqual(filterWorkouts(all, '', 'month', now), [a, monthEdge]);
  assert.deepEqual(filterWorkouts(all, '', 'quarter', now), [a, monthEdge, older]);
  assert.equal(filterWorkouts(all, '', 'all', now).length, 4);
});
test('sorts matching records by date, logged weight or total volume', () => {
  const heavy = { ...a, id: 'heavy', date: '2026-12-24', weight: 80, sets: 1 };
  const highVolume = { ...a, id: 'volume', date: '2026-12-26', weight: 45, sets: 8 };
  const list = [a, heavy, highVolume];
  assert.deepEqual(filterWorkouts(list, '', 'all', now, 'oldest'), [heavy, highVolume, a]);
  assert.deepEqual(filterWorkouts(list, '', 'all', now, 'weight'), [heavy, a, highVolume]);
  assert.deepEqual(filterWorkouts(list, '', 'all', now, 'volume'), [highVolume, a, heavy]);
  assert.deepEqual(list, [a, heavy, highVolume]);
});
