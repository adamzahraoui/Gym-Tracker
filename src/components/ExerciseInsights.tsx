import { useState } from 'react';
import { exerciseInsights, exerciseKey } from '../domain/insights.ts';
import { type Workout } from '../domain/workout.ts';

export function ExerciseInsights({ workouts }: { workouts: Workout[] }) {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const insights = exerciseInsights(workouts);
  const filtered = insights.filter(item => item.key.includes(exerciseKey(query)));
  const visible = expanded ? filtered : filtered.slice(0, 5);
  return <section className="panel insights-panel" aria-labelledby="exercise-insights-heading">
    <div className="section-heading">
      <div><p className="eyebrow">EXERCISE PROGRESS</p><h2 id="exercise-insights-heading">Exercise insights</h2></div>
      <span className="badge">All logged dates</span>
    </div>
    <p className="muted insight-description">Your highest logged working weight, total sets and training volume by exercise. This is not a one-rep-max estimate.</p>
    {insights.length > 0 && <label className="insight-search">Find exercise<input type="search" value={query} placeholder="e.g. bench press" onChange={e => { setQuery(e.target.value); setExpanded(false); }} /></label>}
    {filtered.length === 0 ? <p className="empty">{insights.length ? 'No matching exercise insights.' : 'Log an exercise to see your progress here.'}</p> :
      <ul className="insight-grid">
        {visible.map(insight => <li className="insight-card" key={insight.key}>
          <div className="insight-name"><strong>{insight.name}</strong><span className="muted">Last logged <time dateTime={insight.lastDate}>{insight.lastDate}</time></span></div>
          <dl className="insight-data">
            <div><dt>Highest weight</dt><dd>{insight.maxWeight > 0 ? `${insight.maxWeight.toLocaleString()} kg` : 'No added weight'}</dd></div>
            <div><dt>Training days</dt><dd>{insight.days}</dd></div>
            <div><dt>Total sets</dt><dd>{insight.sets}</dd></div>
            <div><dt>Volume</dt><dd>{insight.volume.toLocaleString()} kg</dd></div>
          </dl>
        </li>)}
      </ul>}
    {filtered.length > 5 && <button type="button" aria-expanded={expanded} onClick={() => setExpanded(v => !v)}>{expanded ? 'Show fewer exercises' : `Show all ${filtered.length} exercises`}</button>}
  </section>;
}
