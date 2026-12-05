import { FiSearch, FiXCircle } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import { CATEGORIES, PRIORITIES, STATUSES } from '../utils/taskHelpers';

export default function TaskFilters({ filters, onChange, onReset }) {
  const { search, setSearch } = useTasks();
  const hasFilters =
    search || filters.status !== 'All' || filters.priority !== 'All' || filters.category !== 'All' || filters.sort !== 'due-asc';

  return (
    <div className="filters tf-card">
      <div className="row g-2 align-items-end">
        <div className="col-12 col-lg-4">
          <label htmlFor="filter-search" className="form-label">Search</label>
          <div className="input-icon">
            <FiSearch aria-hidden="true" />
            <input
              id="filter-search"
              type="search"
              className="form-control"
              placeholder="Search by title"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="col-6 col-lg-2">
          <label htmlFor="filter-status" className="form-label">Status</label>
          <select id="filter-status" className="form-select" value={filters.status} onChange={(e) => onChange('status', e.target.value)}>
            <option value="All">All statuses</option>
            {STATUSES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>

        <div className="col-6 col-lg-2">
          <label htmlFor="filter-priority" className="form-label">Priority</label>
          <select id="filter-priority" className="form-select" value={filters.priority} onChange={(e) => onChange('priority', e.target.value)}>
            <option value="All">All priorities</option>
            {PRIORITIES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>

        <div className="col-6 col-lg-2">
          <label htmlFor="filter-category" className="form-label">Category</label>
          <select id="filter-category" className="form-select" value={filters.category} onChange={(e) => onChange('category', e.target.value)}>
            <option value="All">All categories</option>
            {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>

        <div className="col-6 col-lg-2">
          <label htmlFor="filter-sort" className="form-label">Sort by</label>
          <select id="filter-sort" className="form-select" value={filters.sort} onChange={(e) => onChange('sort', e.target.value)}>
            <option value="due-asc">Due date, soonest</option>
            <option value="due-desc">Due date, latest</option>
            <option value="newest">Recently added</option>
          </select>
        </div>
      </div>

      {hasFilters && (
        <button
          type="button"
          className="btn btn-link btn-sm p-0 mt-2 text-decoration-none"
          onClick={() => {
            setSearch('');
            onReset();
          }}
        >
          <FiXCircle aria-hidden="true" /> Clear search and filters
        </button>
      )}
    </div>
  );
}
