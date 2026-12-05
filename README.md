# TaskFlow – Smart Task Management

A frontend-only task manager built with React, Bootstrap 5, React Router, Chart.js and LocalStorage.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in /dist
```

## Features
- Dashboard with live stats, completion ring, weekly activity chart, status distribution chart, recent tasks and upcoming deadlines
- My Tasks: add, edit, delete (with confirmation), view details, search, filter by status / priority / category, sort by due date, CSV export
- Kanban board with drag-and-drop (plus a status dropdown on every card for touch devices)
- Month calendar with today highlighted, tasks on their due dates, day details and upcoming deadlines
- Settings: light/dark theme, editable profile, notification preferences, export, load sample data, clear all data
- Everything persists in LocalStorage (`taskflow-tasks`, `taskflow-theme`, `taskflow-profile`, `taskflow-notifications`); corrupted data is cleaned or ignored safely

## Structure
```
src/
  assets/       logo.svg
  components/   Sidebar, Navbar, StatCard, TaskCard, TaskForm, TaskFilters, KanbanColumn,
                ConfirmModal, Toast, Modal, Badges, EmptyState, ProgressRing, TaskRow, TaskDetailsModal
  pages/        Dashboard, MyTasks, KanbanBoard, Calendar, Settings
  context/      TaskContext.jsx   (tasks, theme, profile, toasts, search)
  hooks/        useLocalStorage.js, useTaskModals.jsx
  utils/        taskHelpers.js, exportCSV.js
  styles/       global.css
```
