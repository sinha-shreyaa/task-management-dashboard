import { FiPlus } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import useTaskModals from '../hooks/useTaskModals';
import KanbanColumn from '../components/KanbanColumn';
import { STATUSES } from '../utils/taskHelpers';

export default function KanbanBoard() {
  const { tasks, changeStatus } = useTasks();
  const { openAdd, openEdit, openView, askDelete, modals } = useTaskModals();

  // Called when a card is dropped on a column.
  const handleDropTask = (taskId, status) => {
    const task = tasks.find((item) => item.id === taskId);
    if (task && task.status !== status) changeStatus(taskId, status);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Kanban Board</h1>
          <p className="page-subtitle">Drag cards between columns, or use the status menu on each card.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => openAdd()}>
          <FiPlus aria-hidden="true" /> New task
        </button>
      </div>

      <div className="kanban">
        {STATUSES.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={tasks.filter((task) => task.status === status)}
            onDropTask={handleDropTask}
            onView={openView}
            onEdit={openEdit}
            onDelete={askDelete}
          />
        ))}
      </div>

      {modals}
    </>
  );
}
