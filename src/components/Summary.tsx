import { summarize, weeklyActivity } from '../domain/metrics.ts';
import type { Workout } from '../domain/workout.ts';

export function Summary({ workouts }: { workouts: Workout[] }) {
  const stats = summarize(workouts);
  const week = weeklyActivity(workouts);
  const peak = Math.max(1, ...week.map(d => d.sets));
  const cards = [
    ['Training days', stats.sessions.toLocaleString()],
    ['Total sets', stats.sets.toLocaleString()],
    ['Total volume', `${stats.volume.toLocaleString()} kg`],
    ['Exercises', stats.exercises.toLocaleString()],
  ];
  return <section aria-labelledby="summary-heading">
    <h2 id="summary-heading" className="sr-only">Training summary</h2>
    <div className="summary-grid">{cards.map(([title, value]) => <div key={title} className="metric">
      <p>{title}</p><strong>{value}</strong></div>)}</div>
    <div className="panel activity-panel">
      <div className="section-heading"><div><p className="eyebrow">LAST 7 DAYS</p><h2>Training activity</h2></div><span className="muted">Sets per day</span></div>
      <ul className="chart" aria-label="Workout sets for the last seven days">
        {week.map(day => <li key={day.date}>
          <span className="chart-count">{day.sets}</span>
          <div className="bar-track"><div className="bar" style={{ height: `${day.sets / peak * 100}%` }} /></div>
          <time dateTime={day.date}>{day.date.slice(5)}</time></li>)}
      </ul>
    </div>
  </section>;
}
