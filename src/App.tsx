import { useRef, useState } from 'react';
import { WorkoutForm } from './components/WorkoutForm.tsx';
import { History } from './components/History.tsx';
import { ExerciseInsights } from './components/ExerciseInsights.tsx';
import { Summary } from './components/Summary.tsx';
import { createWorkout, repeatWorkout, type Workout, type WorkoutDraft } from './domain/workout.ts';
import { exportBackup, importBackup, loadWorkouts, mergeWorkouts, saveWorkouts } from './domain/storage.ts';

function initialState() {
  try { return { workouts: loadWorkouts(localStorage), blocked: false, notice: '' }; }
  catch { return { workouts: [] as Workout[], blocked: true, notice: 'Local data could not be read. Reset only if you want to discard it.' }; }
}

export default function App() {
  const [state, setState] = useState(initialState);
  const [editing, setEditing] = useState<string | null>(null);
  const [repeat, setRepeat] = useState<{ draft: WorkoutDraft; revision: number } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const repeatRevision = useRef(0);
  const active = state.workouts.find(w => w.id === editing);
  function persist(next: Workout[], notice: string) {
    try { saveWorkouts(localStorage, next); setState({ workouts: next, blocked: false, notice }); return true; }
    catch { setState(prev => ({ ...prev, notice: 'Could not save locally. Your previous records have been kept.' })); return false; }
  }
  function save(draft: WorkoutDraft) {
    try {
      const workout = createWorkout(draft, active?.id ?? crypto.randomUUID());
      const next = active ? state.workouts.map(w => w.id === active.id ? workout : w) : [...state.workouts, workout];
      if (!persist(next, active ? 'Workout updated.' : 'Workout added.')) return false;
      setEditing(null); setRepeat(null); return true;
    } catch (error) { setState(prev => ({ ...prev, notice: error instanceof Error ? error.message : 'Could not add workout.' })); return false; }
  }
  function cancelDraft() { setEditing(null); setRepeat(null); }
  function edit(id: string) { setRepeat(null); setEditing(id); }
  function duplicate(id: string) {
    const original = state.workouts.find(w => w.id === id);
    if (!original) return;
    setEditing(null);
    setRepeat({ draft: repeatWorkout(original), revision: ++repeatRevision.current });
  }
  function remove(id: string) {
    if (!window.confirm('Delete this workout?')) return;
    if (persist(state.workouts.filter(w => w.id !== id), 'Workout deleted.') && editing === id) setEditing(null);
  }
  function download() {
    const url = URL.createObjectURL(new Blob([exportBackup(state.workouts)], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = 'gym-tracker-backup.json';
    link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function restore(file?: File) {
    if (!file) return;
    try {
      if (file.size > 5_000_000) throw new Error('Backup is too large.');
      const incoming = importBackup(await file.text());
      if (state.blocked && !window.confirm('Replace unreadable local data with this backup?')) return;
      persist(mergeWorkouts(state.workouts, incoming), 'Backup imported. Existing IDs were preserved.');
    } catch (error) { setState(prev => ({ ...prev, notice: error instanceof Error ? error.message : 'Invalid backup.' })); }
    finally { if (input.current) input.current.value = ''; }
  }
  return <main className="shell">
    <header className="hero"><div><p className="eyebrow">GYM TRACKER <span> / </span> LOCAL WORKSPACE</p>
      <h1>Make every <span>set count.</span></h1><p>Track your training, see your consistency, own your progress.</p></div>
      <div className="actions"><button type="button" onClick={download} disabled={state.blocked}>Export JSON</button>
        <button type="button" onClick={() => input.current?.click()}>Import backup</button>
        <input ref={input} type="file" accept=".json,application/json" hidden onChange={e => void restore(e.target.files?.[0])} /></div>
    </header>
    <div role="status" aria-live="polite" className="notice">{state.notice}</div>
    <Summary workouts={state.workouts} />
    {state.blocked ? <section className="panel"><h2>Local storage recovery</h2><p>Import a backup or explicitly reset the unreadable log to continue.</p>
      <button type="button" className="danger" onClick={() => { if (window.confirm('Discard unreadable local data?')) persist([], 'Local log reset.'); }}>Reset local log</button></section> :
      <div className="workspace"><WorkoutForm key={active ? `edit-${active.id}` : repeat ? `repeat-${repeat.revision}` : 'new'} initial={active ?? repeat?.draft} mode={active ? 'edit' : repeat ? 'repeat' : 'new'} onSave={save} onCancel={cancelDraft} />
        <History workouts={state.workouts} onEdit={edit} onDelete={remove} onRepeat={duplicate} /></div>}
    {!state.blocked && <ExerciseInsights workouts={state.workouts} />}
    <footer>Local-first · No sign-in required · Training volume = sets × reps × weight</footer>
  </main>;
}
