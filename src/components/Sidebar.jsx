import { NavLink } from 'react-router-dom';
import { FiCalendar, FiCheckSquare, FiColumns, FiGrid, FiSettings, FiX } from 'react-icons/fi';
import logo from '../assets/logo.svg';
import { useTasks } from '../context/TaskContext';
import { getStats } from '../utils/taskHelpers';

const LINKS = [
  { to: '/', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/tasks', label: 'My Tasks', icon: FiCheckSquare },
  { to: '/kanban', label: 'Kanban Board', icon: FiColumns },
  { to: '/calendar', label: 'Calendar', icon: FiCalendar },
  { to: '/settings', label: 'Settings', icon: FiSettings },
];

export default function Sidebar({ isOpen, onClose }) {
  const { tasks } = useTasks();
  const { completed, total, completion } = getStats(tasks);

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'show' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <img src={logo} alt="" width="36" height="36" />
          <span className="brand-name">TaskFlow</span>
          <button type="button" className="icon-btn sidebar-close" aria-label="Close menu" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <nav className="sidebar-nav">
          {LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-progress">
          <div className="d-flex justify-content-between small fw-semibold">
            <span>Overall progress</span>
            <span>{completion}%</span>
          </div>
          <div className="progress tf-progress" role="progressbar" aria-valuenow={completion} aria-valuemin="0" aria-valuemax="100">
            <div className="progress-bar" style={{ width: `${completion}%` }} />
          </div>
          <div className="small text-secondary">
            {completed} of {total} {total === 1 ? 'task' : 'tasks'} done
          </div>
        </div>
      </aside>
    </>
  );
}
