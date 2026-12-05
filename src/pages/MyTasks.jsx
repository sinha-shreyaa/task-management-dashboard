import { useMemo, useState } from 'react';
import { FiDownload, FiFilter, FiInbox, FiPlus } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import useTaskModals from '../hooks/useTaskModals';
import TaskCard from '../components/TaskCard';
import TaskFilters from '../components/TaskFilters';
import EmptyState from '../components/EmptyState';
import { exportTasksToCSV } from '../utils/exportCSV';
import { filterAndSortTasks } from '../utils/taskHelpers';

const DEFAULT_FILTERS = { status: 'All', priority: 'All', category: 'All', sort: 'due-asc' };

export default function MyTasks() {
  const { tasks, search, setSearch, showToast, loadSampleTasks } = useTasks();
  const { openAdd, openEdit, openView, askDelete, modals } = useTaskModals();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const visibleTasks = useMemo(() => filterAndSortTasks(tasks, { search, ...filters }), [tasks, search, filters]);

  const handleFilterChange = (name, value) => setFilters((current) => ({ ...current, [name]: value }));

  const handleExport = () => {
    const count = exportTasksToCSV(visibleTasks);
    showToast(`Exported ${count} ${count === 1 ? 'task' : 'tasks'} to CSV`, 'info');
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Tasks</h1>
          <p className="page-subtitle">
            Showing {visibleTasks.length} of {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
          </p>
        </div>
        <div className="d-flex gap-2">
          <button type="button" className="btn btn-soft" onClick={handleExport} disabled={visibleTasks.length === 0}>
            <FiDownload aria-hidden="true" /> Export CSV
          </button>
          <button type="button" className="btn btn-primary" onClick={() => openAdd()}>
            <FiPlus aria-hidden="true" /> New task
          </button>
        </div>
      </div>

      <TaskFilters filters={filters} onChange={handleFilterChange} onReset={() => setFilters(DEFAULT_FILTERS)} />

      {tasks.length === 0 ? (
        <EmptyState icon={FiInbox} title="No tasks yet" text="Create your first task, or load a few sample tasks to explore the app.">
          <button type="button" className="btn btn-primary" onClick={() => openAdd()}>
            <FiPlus aria-hidden="true" /> Add your first task
          </button>
          <button type="button" className="btn btn-soft" onClick={loadSampleTasks}>
            Load sample tasks
          </button>
        </EmptyState>
      ) : visibleTasks.length === 0 ? (
        <EmptyState icon={FiFilter} title="No tasks match" text="Try a different search term or clear the filters.">
          <button
            type="button"
            className="btn btn-soft"
            onClick={() => {
              setSearch('');
              setFilters(DEFAULT_FILTERS);
            }}
          >
            Clear search and filters
          </button>
        </EmptyState>
      ) : (
        <div className="row g-3 mt-0">
          {visibleTasks.map((task) => (
            <div className="col-md-6 col-xl-4" key={task.id}>
              <TaskCard task={task} onView={openView} onEdit={openEdit} onDelete={askDelete} />
            </div>
          ))}
        </div>
      )}

      {modals}
    </>
  );
}
