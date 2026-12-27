import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App.tsx';
import { loadWorkouts, STORAGE_KEY } from '../src/domain/storage.ts';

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
