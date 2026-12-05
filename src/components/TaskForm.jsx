import { useState } from 'react';
import { CATEGORIES, PRIORITIES, STATUSES, addDays, formatDate, todayISO, toISODate } from '../utils/taskHelpers';

// The modal footer's Save button points at this id (<button form="task-form">).
export const TASK_FORM_ID = 'task-form';

const emptyValues = () => ({
  title: '',
  description: '',
  category: 'Work',
  priority: 'Medium',
  status: 'To Do',
  startDate: todayISO(),
  dueDate: toISODate(addDays(new Date(), 2)),
});

const validate = (values) => {
  const errors = {};
  const title = values.title.trim();

  if (!title) errors.title = 'Enter a task title.';
  else if (title.length < 3) errors.title = 'The title needs at least 3 characters.';
  else if (title.length > 80) errors.title = 'Keep the title under 80 characters.';

  if (values.description.length > 500) errors.description = 'Keep the description under 500 characters.';
  if (!values.startDate) errors.startDate = 'Choose a start date.';
  if (!values.dueDate) errors.dueDate = 'Choose a due date.';
  else if (values.startDate && values.dueDate < values.startDate) {
    errors.dueDate = 'The due date can’t be before the start date.';
  }
  return errors;
};

export default function TaskForm({ task, defaults = {}, onSubmit }) {
  const [values, setValues] = useState(() =>
    task
      ? {
          title: task.title,
          description: task.description,
          category: task.category,
          priority: task.priority,
          status: task.status,
          startDate: task.startDate,
          dueDate: task.dueDate,
        }
      : { ...emptyValues(), ...defaults }
  );
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    // Clear the error for this field (and the due date, which depends on the start date).
    setErrors((current) => ({ ...current, [name]: undefined, ...(name === 'startDate' ? { dueDate: undefined } : {}) }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = validate(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    onSubmit({ ...values, title: values.title.trim(), description: values.description.trim() });
  };

  const fieldClass = (name) => `form-control ${errors[name] ? 'is-invalid' : ''}`;

  return (
    <form id={TASK_FORM_ID} onSubmit={handleSubmit} noValidate>
      <div className="row g-3">
        <div className="col-12">
          <label htmlFor="task-title" className="form-label">Title</label>
          <input
            id="task-title"
            name="title"
            className={fieldClass('title')}
            value={values.title}
            onChange={handleChange}
            placeholder="e.g. Prepare sprint demo"
            maxLength={100}
            autoFocus
          />
          {errors.title && <div className="invalid-feedback">{errors.title}</div>}
        </div>

        <div className="col-12">
          <label htmlFor="task-description" className="form-label">Description</label>
          <textarea
            id="task-description"
            name="description"
            rows={3}
            className={fieldClass('description')}
            value={values.description}
            onChange={handleChange}
            placeholder="Add any details you’ll need later (optional)"
          />
          <div className="d-flex justify-content-between">
            {errors.description ? <div className="invalid-feedback d-block">{errors.description}</div> : <span />}
            <small className={values.description.length > 500 ? 'text-danger' : 'text-secondary'}>
              {values.description.length}/500
            </small>
          </div>
        </div>

        <div className="col-sm-4">
          <label htmlFor="task-category" className="form-label">Category</label>
          <select id="task-category" name="category" className="form-select" value={values.category} onChange={handleChange}>
            {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div className="col-sm-4">
          <label htmlFor="task-priority" className="form-label">Priority</label>
          <select id="task-priority" name="priority" className="form-select" value={values.priority} onChange={handleChange}>
            {PRIORITIES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div className="col-sm-4">
          <label htmlFor="task-status" className="form-label">Status</label>
          <select id="task-status" name="status" className="form-select" value={values.status} onChange={handleChange}>
            {STATUSES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>

        <div className="col-sm-6">
          <label htmlFor="task-start" className="form-label">Start date</label>
          <input id="task-start" name="startDate" type="date" className={fieldClass('startDate')} value={values.startDate} onChange={handleChange} />
          {errors.startDate && <div className="invalid-feedback">{errors.startDate}</div>}
        </div>
        <div className="col-sm-6">
          <label htmlFor="task-due" className="form-label">Due date</label>
          <input id="task-due" name="dueDate" type="date" className={fieldClass('dueDate')} value={values.dueDate} onChange={handleChange} />
          {errors.dueDate && <div className="invalid-feedback">{errors.dueDate}</div>}
        </div>

        {task && (
          <div className="col-12">
            <small className="text-secondary">
              {task.id}, created {formatDate(task.createdDate)}
            </small>
          </div>
        )}
      </div>
    </form>
  );
}
