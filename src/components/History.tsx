import { useState } from 'react';
import { filterWorkouts } from '../domain/metrics.ts';
import { volume, type Workout } from '../domain/workout.ts';

export function History({ workouts, onEdit, onDelete }: {
  workouts: Workout[]; onEdit: (id: string) => void; onDelete: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState(false);
  const records = filterWorkouts(workouts, query, recent);
  return <section className="panel history" aria-labelledby="history-heading">
    <div className="section-heading"><div><p className="eyebrow">PAST SESSIONS</p><h2 id="history-heading">Workout history</h2></div>
      <span className="badge">{records.length} entries</span></div>
    <div className="filters">
      <label>Search<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Exercise or note" /></label>
      <label>Period<select value={recent ? 'week' : 'all'} onChange={e => setRecent(e.target.value === 'week')}>
        <option value="all">All dates</option><option value="week">Last 7 days</option>
      </select></label>
    </div>
    {records.length === 0 ? <p className="empty">{workouts.length ? 'No matching workouts.' : 'Your first workout will appear here.'}</p> :
      <ul className="records">{records.map(w => <li key={w.id} className="record">
        <div><span className="muted">{w.date}</span><h3>{w.exercise}</h3>
          <p>{w.sets} sets × {w.reps} reps · {w.weight} kg</p>
          {w.notes && <p className="muted">{w.notes}</p>}</div>
        <div className="record-end"><strong>{volume(w).toLocaleString(undefined, { maximumFractionDigits: 2 })} kg</strong>
          <span className="muted">total volume</span>
          <div className="actions"><button type="button" aria-label={`Edit ${w.exercise}`} onClick={() => onEdit(w.id)}>Edit</button>
            <button className="danger" type="button" aria-label={`Delete ${w.exercise}`} onClick={() => onDelete(w.id)}>Delete</button></div>
        </div>
      </li>)}</ul>}
  </section>;
}
