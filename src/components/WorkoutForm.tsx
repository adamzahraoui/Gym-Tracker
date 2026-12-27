import { useState, type FormEvent } from 'react';
import { localDate, type Workout, type WorkoutDraft } from '../domain/workout.ts';

export function WorkoutForm({ initial, onSave, onCancel }: {
  initial?: Workout; onSave: (draft: WorkoutDraft) => boolean; onCancel: () => void;
}) {
  const [exercise, setExercise] = useState(initial?.exercise ?? '');
  const [date, setDate] = useState(initial?.date ?? localDate());
  const [sets, setSets] = useState(String(initial?.sets ?? 3));
  const [reps, setReps] = useState(String(initial?.reps ?? 10));
  const [weight, setWeight] = useState(String(initial?.weight ?? 0));
  const [notes, setNotes] = useState(initial?.notes ?? '');
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (onSave({ exercise, date, sets: Number(sets), reps: Number(reps), weight: Number(weight), notes }) && !initial) {
      setExercise(''); setNotes('');
    }
  }
  return <section className="panel" aria-labelledby="form-heading">
    <p className="eyebrow">TRAINING LOG</p>
    <h2 id="form-heading">{initial ? 'Edit workout' : 'Log an exercise'}</h2>
    <form className="workout-form" onSubmit={submit}>
      <label>Exercise<input required maxLength={80} value={exercise} onChange={e => setExercise(e.target.value)} placeholder="e.g. Incline dumbbell press" /></label>
      <label>Date<input type="date" required min="1900-01-01" max="2100-12-31" value={date} onChange={e => setDate(e.target.value)} /></label>
      <div className="form-grid">
        <label>Sets<input type="number" required min="1" max="50" value={sets} onChange={e => setSets(e.target.value)} /></label>
        <label>Reps<input type="number" required min="1" max="300" value={reps} onChange={e => setReps(e.target.value)} /></label>
        <label>Weight (kg)<input type="number" required min="0" max="1000" step="0.01" value={weight} onChange={e => setWeight(e.target.value)} /></label>
      </div>
      <label>Notes (optional)<textarea maxLength={240} rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Tempo, effort, technique…" /></label>
      <div className="actions"><button className="primary" type="submit">{initial ? 'Save changes' : 'Add workout'}</button>
        {initial && <button type="button" onClick={onCancel}>Cancel</button>}</div>
    </form>
  </section>;
}
