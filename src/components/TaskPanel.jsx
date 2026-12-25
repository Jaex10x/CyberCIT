// The left side of a task on the bench or the rack: what to do, and what works already.
// goals: [{ text, met }]. `after` is where to go once it works.
export default function TaskPanel({ task, goals, back, after, children }) {
  return (
    <aside className="bench-task" aria-label="Task">
      <a className="back" href={back.href}>{back.label}</a>
      <h1>{task.title}</h1>
      {task.brief && <p className="bench-brief">{task.brief}</p>}
      <ul className="goals">
        {goals.map((g, i) => (
          <li key={i} className={g.met ? 'is-met' : undefined}>
            {g.text}
            <span className="sh-sr-only">{g.met ? ' (done)' : ' (not done)'}</span>
          </li>
        ))}
      </ul>
      <div role="status">
        {goals.every((g) => g.met) && (
          <p className="solved">
            <strong>It works.</strong> <a href={after.href}>{after.label}</a>
          </p>
        )}
      </div>
      {task.notes.map((n) => <p key={n} className="bench-note">{n}</p>)}
      {task.hint && <details><summary>Show a hint</summary><p>{task.hint}</p></details>}
      {children}
    </aside>
  )
}
