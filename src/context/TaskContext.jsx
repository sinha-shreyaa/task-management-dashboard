import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { getSampleTasks, nextTaskId, sanitizeTasks, todayISO } from '../utils/taskHelpers';

const TaskContext = createContext(null);

const DEFAULT_PROFILE = {
  name: 'Alex Morgan',
  email: 'alex.morgan@example.com',
  role: 'Frontend Developer',
};

const DEFAULT_NOTIFICATIONS = {
  dueSoon: true,
  overdue: true,
  weeklySummary: false,
  emailDigest: false,
};

// Merges stored settings with defaults so missing keys never break the UI.
const mergeWithDefaults = (defaults) => (value) =>
  value && typeof value === 'object' && !Array.isArray(value) ? { ...defaults, ...value } : null;

const validateTheme = (value) => (value === 'light' || value === 'dark' ? value : null);

const getInitialTheme = () =>
  window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useLocalStorage('taskflow-tasks', getSampleTasks, sanitizeTasks);
  const [theme, setTheme] = useLocalStorage('taskflow-theme', getInitialTheme, validateTheme);
  const [profile, setProfile] = useLocalStorage('taskflow-profile', DEFAULT_PROFILE, mergeWithDefaults(DEFAULT_PROFILE));
  const [notificationPrefs, setNotificationPrefs] = useLocalStorage(
    'taskflow-notifications',
    DEFAULT_NOTIFICATIONS,
    mergeWithDefaults(DEFAULT_NOTIFICATIONS)
  );
  const [search, setSearch] = useState('');
  const [toasts, setToasts] = useState([]);

  // Apply the theme to the whole page (Bootstrap + our CSS variables read this attribute).
  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', theme);
  }, [theme]);

  /* ---------- Toasts ---------- */
  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((current) => [...current.slice(-2), { id, message, type }]);
      setTimeout(() => dismissToast(id), 3500);
    },
    [dismissToast]
  );

  /* ---------- Tasks ---------- */
  const addTask = useCallback(
    (data) => {
      setTasks((current) => [
        {
          ...data,
          id: nextTaskId(current),
          createdDate: todayISO(),
          completedDate: data.status === 'Completed' ? todayISO() : null,
        },
        ...current,
      ]);
      showToast('Task added');
    },
    [setTasks, showToast]
  );

  // Changes fields on a task and keeps completedDate in sync with the status.
  const patchTask = useCallback(
    (id, changes) => {
      setTasks((current) =>
        current.map((task) => {
          if (task.id !== id) return task;
          const next = { ...task, ...changes };
          if (next.status === 'Completed') {
            next.completedDate = task.status === 'Completed' ? task.completedDate : todayISO();
          } else {
            next.completedDate = null;
          }
          return next;
        })
      );
    },
    [setTasks]
  );

  const updateTask = useCallback(
    (id, changes) => {
      patchTask(id, changes);
      showToast('Task updated');
    },
    [patchTask, showToast]
  );

  const changeStatus = useCallback(
    (id, status) => {
      patchTask(id, { status });
      showToast(status === 'Completed' ? 'Task completed' : `Moved to ${status}`);
    },
    [patchTask, showToast]
  );

  const deleteTask = useCallback(
    (id) => {
      setTasks((current) => current.filter((task) => task.id !== id));
      showToast('Task deleted', 'danger');
    },
    [setTasks, showToast]
  );

  const clearAllTasks = useCallback(() => {
    setTasks([]);
    showToast('All tasks cleared', 'danger');
  }, [setTasks, showToast]);

  const loadSampleTasks = useCallback(() => {
    setTasks(getSampleTasks());
    showToast('Sample tasks loaded', 'info');
  }, [setTasks, showToast]);

  /* ---------- Settings ---------- */
  const toggleTheme = useCallback(() => setTheme((current) => (current === 'dark' ? 'light' : 'dark')), [setTheme]);

  const value = useMemo(
    () => ({
      tasks,
      addTask,
      updateTask,
      changeStatus,
      deleteTask,
      clearAllTasks,
      loadSampleTasks,
      theme,
      setTheme,
      toggleTheme,
      profile,
      setProfile,
      notificationPrefs,
      setNotificationPrefs,
      search,
      setSearch,
      toasts,
      showToast,
      dismissToast,
    }),
    [
      tasks, addTask, updateTask, changeStatus, deleteTask, clearAllTasks, loadSampleTasks,
      theme, setTheme, toggleTheme, profile, setProfile, notificationPrefs, setNotificationPrefs,
      search, toasts, showToast, dismissToast,
    ]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

// Custom hook so components can write `const { tasks } = useTasks();`
export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) throw new Error('useTasks must be used inside <TaskProvider>');
  return context;
}
