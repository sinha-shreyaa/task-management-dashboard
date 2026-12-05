import { useState } from 'react';
import { FiCalendar, FiCheck, FiEdit2, FiRotateCcw, FiTrash2 } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import { CategoryTag, PriorityBadge, StatusBadge } from './Badges';
import { STATUSES, formatDate, getDueTone } from '../utils/taskHelpers';

/**
 * variant="list"  -> card on the My Tasks page (status badge + quick complete button)
 * variant="board" -> draggable card on the Kanban board (status dropdown)
 */
export default function TaskCard({ task, variant = 'list', onView, onEdit, onDelete }) {
  const { changeStatus } = useTasks();
  const [dragging, setDragging] = useState(false);
  const isBoard = variant === 'board';
  const isDone = task.status === 'Completed';

  const handleDragStart = (event) => {
    event.dataTransfer.setData('text/plain', task.id);
    event.dataTransfer.effectAllowed = 'move';
    setDragging(true);
  };

  return (
    <article
      className={`task-card ${isBoard ? 'task-card-board' : ''} ${isDone ? 'is-done' : ''} ${dragging ? 'is-dragging' : ''}`}
      draggable={isBoard}
      onDragStart={isBoard ? handleDragStart : undefined}
      onDragEnd={() => setDragging(false)}
    >
      <div className="task-card-top">
        <button type="button" className="task-title-btn" onClick={() => onView(task)}>
          {task.title}
        </button>
        <PriorityBadge priority={task.priority} />
      </div>

      {task.description && <p className="task-desc">{task.description}</p>}

      <div className="task-meta">
        <CategoryTag category={task.category} />
        <span className={`due-text due-${getDueTone(task)}`}>
          <FiCalendar aria-hidden="true" /> {formatDate(task.dueDate, { month: 'short', day: 'numeric' })}
        </span>
      </div>

      <div className="task-card-footer">
        {isBoard ? (
          <select
            className="form-select form-select-sm status-select"
            aria-label={`Status for ${task.title}`}
            value={task.status}
            onChange={(event) => changeStatus(task.id, event.target.value)}
          >
            {STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        ) : (
          <StatusBadge status={task.status} />
        )}

        <div className="task-actions">
          {!isBoard && (
            <button
              type="button"
              className="icon-btn"
              title={isDone ? 'Reopen task' : 'Mark as completed'}
              aria-label={isDone ? `Reopen ${task.title}` : `Mark ${task.title} as completed`}
              onClick={() => changeStatus(task.id, isDone ? 'To Do' : 'Completed')}
            >
              {isDone ? <FiRotateCcw /> : <FiCheck />}
            </button>
          )}
          <button type="button" className="icon-btn" title="Edit task" aria-label={`Edit ${task.title}`} onClick={() => onEdit(task)}>
            <FiEdit2 />
          </button>
          <button type="button" className="icon-btn danger" title="Delete task" aria-label={`Delete ${task.title}`} onClick={() => onDelete(task)}>
            <FiTrash2 />
          </button>
        </div>
      </div>
    </article>
  );
}
