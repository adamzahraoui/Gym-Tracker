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
