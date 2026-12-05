import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import Modal from './Modal';
import { CategoryTag, PriorityBadge, StatusBadge } from './Badges';
import { formatDate, getDueLabel, getDueTone } from '../utils/taskHelpers';

function Detail({ label, children }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default function TaskDetailsModal({ task, onClose, onEdit, onDelete }) {
  return (
    <Modal
      title={task.title}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-soft me-auto" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn btn-soft text-danger" onClick={() => onDelete(task)}>
            <FiTrash2 aria-hidden="true" /> Delete
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onEdit(task)}>
            <FiEdit2 aria-hidden="true" /> Edit task
          </button>
        </>
      }
    >
      <p className={`detail-description ${task.description ? '' : 'text-secondary'}`}>
        {task.description || 'No description added.'}
      </p>

      <dl className="detail-grid">
        <Detail label="Task ID">{task.id}</Detail>
        <Detail label="Status"><StatusBadge status={task.status} /></Detail>
        <Detail label="Priority"><PriorityBadge priority={task.priority} /></Detail>
        <Detail label="Category"><CategoryTag category={task.category} /></Detail>
        <Detail label="Start date">{formatDate(task.startDate)}</Detail>
        <Detail label="Due date">
          {formatDate(task.dueDate)}
          <span className={`due-chip due-${getDueTone(task)} ms-2`}>{getDueLabel(task)}</span>
        </Detail>
        <Detail label="Created">{formatDate(task.createdDate)}</Detail>
        {task.completedDate && <Detail label="Completed">{formatDate(task.completedDate)}</Detail>}
      </dl>
    </Modal>
  );
}
