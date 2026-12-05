// Compact clickable row used in the dashboard lists and the calendar side panel.
export default function TaskRow({ task, subtitle, right, onClick }) {
  return (
    <button type="button" className="task-row" onClick={() => onClick(task)}>
      <i className={`dot dot-${task.priority.toLowerCase()}`} title={`${task.priority} priority`} />
      <span className="task-row-main">
        <span className="task-row-title">{task.title}</span>
        {subtitle && <span className="task-row-sub">{subtitle}</span>}
      </span>
      {right}
    </button>
  );
}
