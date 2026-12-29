import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App.tsx';
import { loadWorkouts, saveWorkouts, STORAGE_KEY } from '../src/domain/storage.ts';

import { localDate } from '../src/domain/workout.ts';

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('Gym Tracker workflow', () => {
  it('adds, searches, edits, reloads and deletes a persisted workout', async () => {
    const user = userEvent.setup();
    const view = render(<App />);
    await user.type(screen.getByLabelText('Exercise', { exact: true }), 'Bench press');
    await user.clear(screen.getByLabelText('Weight (kg)'));
    await user.type(screen.getByLabelText('Weight (kg)'), '50');
    await user.click(screen.getByRole('button', { name: 'Add workout' }));
    expect(screen.getByRole('heading', { name: 'Bench press' })).toBeTruthy();
    expect(loadWorkouts(localStorage)[0]?.weight).toBe(50);
    expect(screen.getAllByText('1,500 kg').length).toBeGreaterThan(0);
    const search = screen.getByLabelText('Search');
    await user.type(search, 'Squat');
    expect(screen.getByText('No matching workouts.')).toBeTruthy();
    await user.clear(search);
    await user.click(screen.getByRole('button', { name: 'Edit Bench press' }));
    const edit = screen.getByRole('region', { name: 'Edit workout' });
    await user.clear(within(edit).getByLabelText('Weight (kg)'));
    await user.type(within(edit).getByLabelText('Weight (kg)'), '55');
    await user.click(within(edit).getByRole('button', { name: 'Save changes' }));
    expect(loadWorkouts(localStorage)[0]?.weight).toBe(55);
    view.unmount();
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Bench press' })).toBeTruthy();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await user.click(screen.getByRole('button', { name: 'Delete Bench press' }));
    expect(loadWorkouts(localStorage)).toEqual([]);
  });
  it('does not overwrite corrupt storage before explicit reset', async () => {
    localStorage.setItem(STORAGE_KEY, '{broken');
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Local storage recovery' })).toBeTruthy();
    expect(localStorage.getItem(STORAGE_KEY)).toBe('{broken');
    expect(screen.queryByRole('button', { name: 'Add workout' })).toBeNull();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await user.click(screen.getByRole('button', { name: 'Reset local log' }));
    expect(loadWorkouts(localStorage)).toEqual([]);
    expect(screen.getByRole('button', { name: 'Add workout' })).toBeTruthy();
  });
});

describe('History insights', () => {
  it('filters and sorts history without changing stored entries, and resets the filters', async () => {
    const user = userEvent.setup();
    const records = [
      { id: 'bench', date: localDate(), exercise: 'Bench press', sets: 3, reps: 10, weight: 50, notes: 'Tempo' },
      { id: 'row', date: localDate(), exercise: 'Row', sets: 4, reps: 8, weight: 60, notes: '' },
      { id: 'old', date: '2020-01-01', exercise: 'Squat', sets: 3, reps: 8, weight: 70, notes: '' },
    ];
    saveWorkouts(localStorage, records);
    render(<App />);
    const history = screen.getByRole('region', { name: 'Workout history' });
    await user.selectOptions(within(history).getByLabelText('Period'), 'month');
    await user.selectOptions(within(history).getByLabelText('Sort'), 'weight');
    expect(within(history).queryByRole('heading', { name: 'Squat' })).toBeNull();
    expect(within(history).getAllByRole('heading', { level: 3 }).map(x => x.textContent)).toEqual(['Row', 'Bench press']);
    expect(within(history).getByRole('status').textContent).toContain('2 of 3 entries');
    await user.type(within(history).getByLabelText('Search'), 'tempo');
    expect(within(history).getByRole('status').textContent).toContain('1 of 3 entries');
    await user.click(within(history).getByRole('button', { name: 'Reset filters' }));
    expect(within(history).getByRole('status').textContent).toContain('3 of 3 entries');
    expect(loadWorkouts(localStorage)).toEqual(records);
  });
  it('shows accurate exercise insights separately from the history filter', async () => {
    const user = userEvent.setup();
    const first = { id: 'a', date: '2026-12-27', exercise: 'Bench press', sets: 3, reps: 10, weight: 50, notes: '' };
    saveWorkouts(localStorage, [first, { ...first, id: 'b', exercise: 'BENCH PRESS', date: '2026-12-28', weight: 60 }, { ...first, id: 'c', exercise: 'Push-up', weight: 0 }]);
    render(<App />);
    const insights = screen.getByRole('region', { name: 'Exercise insights' });
    expect(within(insights).getAllByRole('listitem')).toHaveLength(2);
    await user.type(within(insights).getByLabelText('Find exercise'), 'bench');
    expect(within(insights).getAllByRole('listitem')).toHaveLength(1);
    expect(within(insights).getByText('60 kg')).toBeTruthy();
    expect(within(insights).getByText('3,300 kg')).toBeTruthy();
    await user.clear(within(insights).getByLabelText('Find exercise'));
    expect(within(insights).getByText('No added weight')).toBeTruthy();
  });
});

describe('Repeat workouts', () => {
  it('prefills a separate editable draft, preserves the original, and supports cancellation', async () => {
    const user = userEvent.setup();
    const original = { id: 'original', date: '2026-12-25', exercise: 'Deadlift', sets: 4, reps: 6, weight: 85, notes: 'Previous session' };
    saveWorkouts(localStorage, [original]);
    const view = render(<App />);
    const history = screen.getByRole('region', { name: 'Workout history' });
    await user.click(within(history).getByRole('button', { name: 'Repeat Deadlift' }));
    let draft = screen.getByRole('region', { name: 'Repeat workout' });
    expect(document.activeElement).toBe(within(draft).getByRole('heading', { name: 'Repeat workout' }));
    expect((within(draft).getByLabelText('Date') as HTMLInputElement).value).toBe(localDate());
    expect((within(draft).getByLabelText('Weight (kg)') as HTMLInputElement).value).toBe('85');
    expect((within(draft).getByLabelText('Notes (optional)') as HTMLTextAreaElement).value).toBe('');
    await user.click(within(draft).getByRole('button', { name: 'Cancel' }));
    expect(loadWorkouts(localStorage)).toEqual([original]);
    await user.click(within(history).getByRole('button', { name: 'Repeat Deadlift' }));
    draft = screen.getByRole('region', { name: 'Repeat workout' });
    await user.clear(within(draft).getByLabelText('Weight (kg)'));
    await user.type(within(draft).getByLabelText('Weight (kg)'), '90');
    await user.click(within(draft).getByRole('button', { name: 'Add workout' }));
    const stored = loadWorkouts(localStorage);
    expect(stored).toHaveLength(2);
    expect(stored[0]).toEqual(original);
    expect(stored[1]).toMatchObject({ exercise: 'Deadlift', weight: 90, date: localDate(), notes: '' });
    expect(stored[1]?.id).not.toBe(original.id);
    view.unmount();
    render(<App />);
    expect(screen.getByRole('region', { name: 'Workout history' })).toBeTruthy();
    expect(loadWorkouts(localStorage)).toEqual(stored);
  });
});
