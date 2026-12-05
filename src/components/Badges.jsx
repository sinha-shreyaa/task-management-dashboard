import { FiTag } from 'react-icons/fi';

const STATUS_CLASS = {
  'To Do': 'badge-todo',
  'In Progress': 'badge-progress',
  Completed: 'badge-done',
};

export function StatusBadge({ status }) {
  return <span className={`tf-badge ${STATUS_CLASS[status] || 'badge-todo'}`}>{status}</span>;
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`tf-badge priority-${priority.toLowerCase()}`}>
      <i className={`dot dot-${priority.toLowerCase()}`} aria-hidden="true" />
      {priority}
    </span>
  );
}

export function CategoryTag({ category }) {
  return (
    <span className="category-tag">
      <FiTag aria-hidden="true" /> {category}
    </span>
  );
}
