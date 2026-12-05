import { useState } from 'react';
import EmptyState from './EmptyState';
import TaskCard from './TaskCard';

export default function KanbanColumn({ status, tasks, onDropTask, onView, onEdit, onDelete }) {
  const [isOver, setIsOver] = useState(false);

  const handleDragOver = (event) => {
    event.preventDefault(); // required to allow dropping
    event.dataTransfer.dropEffect = 'move';
    setIsOver(true);
  };

  const handleDragLeave = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setIsOver(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsOver(false);
    const taskId = event.dataTransfer.getData('text/plain');
    if (taskId) onDropTask(taskId, status);
  };

  const slug = status.toLowerCase().replace(/\s+/g, '-');

  return (
    <section
      className={`kanban-col ${isOver ? 'is-over' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      aria-label={`${status} column`}
    >
      <header className="kanban-col-header">
        <span className={`kanban-dot kanban-dot-${slug}`} aria-hidden="true" />
        <h2>{status}</h2>
        <span className="kanban-count">{tasks.length}</span>
      </header>

      <div className="kanban-list">
        {tasks.length === 0 ? (
          <EmptyState compact title="Nothing here yet" text="Drop a task into this column." />
        ) : (
          tasks.map((task) => (
            <TaskCard key={task.id} task={task} variant="board" onView={onView} onEdit={onEdit} onDelete={onDelete} />
          ))
        )}
      </div>
    </section>
  );
}
