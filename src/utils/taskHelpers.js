// Shared constants and helper functions for working with tasks.

export const STATUSES = ['To Do', 'In Progress', 'Completed'];
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const CATEGORIES = ['Work', 'Personal', 'Study', 'Health', 'Finance', 'Other'];

// One colour per status, reused by the charts.
export const STATUS_COLORS = {
  'To Do': '#8A8FB8',
  'In Progress': '#2F7BF0',
  Completed: '#6C47FF',
};

/* ------------------------------------------------------------------ */
/* Dates (stored as "YYYY-MM-DD" strings so they never shift timezone) */
/* ------------------------------------------------------------------ */

export const toISODate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const todayISO = () => toISODate(new Date());

export const parseISODate = (value) => {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
};

export const addDays = (date, amount) => {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
};

export const formatDate = (value, options) => {
  const date = parseISODate(value);
  if (!date) return '—';
  return date.toLocaleDateString(undefined, options || { month: 'short', day: 'numeric', year: 'numeric' });
};

// Whole days between today and the given date (negative = in the past).
export const daysUntil = (isoDate) => {
  const target = parseISODate(isoDate);
  const today = parseISODate(todayISO());
  if (!target) return 0;
  return Math.round((target - today) / 86400000);
};

export const isOverdue = (task) => task.status !== 'Completed' && daysUntil(task.dueDate) < 0;

export const getDueTone = (task) => {
  if (task.status === 'Completed') return 'done';
  const days = daysUntil(task.dueDate);
  if (days < 0) return 'overdue';
  if (days <= 2) return 'soon';
  return 'later';
};

export const getDueLabel = (task) => {
  if (task.status === 'Completed') return 'Completed';
  const days = daysUntil(task.dueDate);
  if (days < 0) return `Overdue by ${-days} ${-days === 1 ? 'day' : 'days'}`;
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  return `Due in ${days} days`;
};

export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

export const getInitials = (name = '') => {
  const letters = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
  return letters || 'U';
};

/* ------------------------------------------------------------------ */
/* Task creation / validation                                          */
/* ------------------------------------------------------------------ */

const idNumber = (task) => parseInt(String(task.id).replace(/\D/g, ''), 10) || 0;

// IDs look like TF-1001, TF-1002 ...
export const nextTaskId = (tasks) => {
  const max = tasks.reduce((highest, task) => Math.max(highest, idNumber(task)), 1000);
  return `TF-${max + 1}`;
};

// Cleans whatever came out of LocalStorage so bad data can never crash the app.
// Returns null when the stored value is not an array at all.
export const sanitizeTasks = (value) => {
  if (!Array.isArray(value)) return null;

  const clean = [];
  value.forEach((item) => {
    if (!item || typeof item !== 'object') return;
    if (typeof item.title !== 'string' || !item.title.trim()) return;

    const status = STATUSES.includes(item.status) ? item.status : 'To Do';
    const task = {
      id: item.id ? String(item.id) : '',
      title: item.title.trim().slice(0, 80),
      description: typeof item.description === 'string' ? item.description.slice(0, 500) : '',
      category: CATEGORIES.includes(item.category) ? item.category : 'Other',
      priority: PRIORITIES.includes(item.priority) ? item.priority : 'Medium',
      status,
      startDate: parseISODate(item.startDate) ? item.startDate : todayISO(),
      dueDate: parseISODate(item.dueDate) ? item.dueDate : todayISO(),
      createdDate: parseISODate(item.createdDate) ? item.createdDate : todayISO(),
      completedDate:
        status === 'Completed'
          ? parseISODate(item.completedDate)
            ? item.completedDate
            : todayISO()
          : null,
    };

    // Make sure every task has a unique id.
    if (!task.id || clean.some((existing) => existing.id === task.id)) {
      task.id = nextTaskId(clean);
    }
    clean.push(task);
  });
  return clean;
};

/* ------------------------------------------------------------------ */
/* Filtering, sorting and dashboard statistics                         */
/* ------------------------------------------------------------------ */

export const filterAndSortTasks = (
  tasks,
  { search = '', status = 'All', priority = 'All', category = 'All', sort = 'due-asc' }
) => {
  const query = search.trim().toLowerCase();

  const result = tasks.filter(
    (task) =>
      (!query || task.title.toLowerCase().includes(query)) &&
      (status === 'All' || task.status === status) &&
      (priority === 'All' || task.priority === priority) &&
      (category === 'All' || task.category === category)
  );

  const sorters = {
    'due-asc': (a, b) => a.dueDate.localeCompare(b.dueDate),
    'due-desc': (a, b) => b.dueDate.localeCompare(a.dueDate),
    newest: (a, b) => b.createdDate.localeCompare(a.createdDate) || idNumber(b) - idNumber(a),
  };
  return result.sort(sorters[sort] || sorters['due-asc']);
};

export const getStats = (tasks) => {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'Completed').length;
  const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
  const todo = tasks.filter((t) => t.status === 'To Do').length;
  return {
    total,
    completed,
    inProgress,
    todo,
    open: total - completed,
    completion: total ? Math.round((completed / total) * 100) : 0,
    overdue: tasks.filter(isOverdue).length,
    dueToday: tasks.filter((t) => t.status !== 'Completed' && daysUntil(t.dueDate) === 0).length,
  };
};

// Tasks created and completed on each of the last 7 days.
export const getWeeklyActivity = (tasks) => {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  return {
    labels: days.map((d, i) => (i === 6 ? 'Today' : d.toLocaleDateString(undefined, { weekday: 'short' }))),
    created: days.map((d) => tasks.filter((t) => t.createdDate === toISODate(d)).length),
    completed: days.map((d) => tasks.filter((t) => t.completedDate === toISODate(d)).length),
  };
};

export const getRecentTasks = (tasks, limit = 5) =>
  [...tasks]
    .sort((a, b) => b.createdDate.localeCompare(a.createdDate) || idNumber(b) - idNumber(a))
    .slice(0, limit);

// Open tasks ordered by due date (overdue ones come first).
export const getUpcomingTasks = (tasks, limit = 5) =>
  tasks
    .filter((t) => t.status !== 'Completed')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, limit);

/* ------------------------------------------------------------------ */
/* Sample data shown the first time the app is opened                  */
/* ------------------------------------------------------------------ */

export const getSampleTasks = () => {
  const today = new Date();
  const day = (offset) => (offset === null ? null : toISODate(addDays(today, offset)));

  // [title, description, category, priority, status, start, due, created, completed] (offsets from today)
  const rows = [
    ['Finalize portfolio case study', 'Write up the problem, design decisions and results for the TaskFlow project.', 'Work', 'High', 'In Progress', -2, 2, -6, null],
    ['Review pull request feedback', 'Go through the comments on the dashboard PR and push the requested fixes.', 'Work', 'Medium', 'To Do', 0, 1, -1, null],
    ['Prepare for frontend interview', 'Revise closures, the event loop, React rendering and CSS layout questions.', 'Study', 'High', 'In Progress', -3, 4, -5, null],
    ['Complete React hooks revision', 'Finish useEffect, useMemo and custom hook exercises.', 'Study', 'Medium', 'Completed', -5, -1, -6, -2],
    ['Pay college fee instalment', 'Pay through the student portal and save the receipt.', 'Finance', 'High', 'To Do', -2, -1, -4, null],
    ['Morning run – 5 km', 'Easy pace, track it in the fitness app.', 'Health', 'Low', 'Completed', -4, -3, -5, -3],
    ['Book dentist appointment', 'Call the clinic and pick a slot next week.', 'Health', 'Medium', 'To Do', 0, 5, 0, null],
    ['Update resume and LinkedIn', 'Add the TaskFlow project and refresh the skills section.', 'Work', 'High', 'Completed', -6, -4, -6, -4],
    ['Plan weekend trip', 'Shortlist two destinations and compare train timings.', 'Personal', 'Low', 'To Do', 1, 8, -1, null],
    ['Submit internship report', 'Final proofread, add references, and upload the PDF.', 'Study', 'High', 'To Do', 0, 3, -2, null],
    ['Refactor sidebar component', 'Split navigation items into a config array.', 'Work', 'Medium', 'Completed', -3, -1, -4, -1],
    ['Grocery shopping', 'Vegetables, rice, milk and coffee.', 'Personal', 'Low', 'Completed', -1, 0, -2, 0],
    ['Write unit tests for utils', 'Cover date helpers and the CSV export.', 'Work', 'Medium', 'In Progress', -1, 6, -3, null],
  ];

  return rows.map(([title, description, category, priority, status, start, due, created, completed], index) => ({
    id: `TF-${1001 + index}`,
    title,
    description,
    category,
    priority,
    status,
    startDate: day(start),
    dueDate: day(due),
    createdDate: day(created),
    completedDate: day(completed),
  }));
};
