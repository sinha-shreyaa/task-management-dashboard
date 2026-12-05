import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { FiActivity, FiCheckCircle, FiClock, FiList, FiPieChart, FiPlus, FiBarChart2, FiInbox } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import useTaskModals from '../hooks/useTaskModals';
import StatCard from '../components/StatCard';
import ProgressRing from '../components/ProgressRing';
import TaskRow from '../components/TaskRow';
import EmptyState from '../components/EmptyState';
import { StatusBadge } from '../components/Badges';
import {
  STATUS_COLORS,
  formatDate,
  getDueLabel,
  getDueTone,
  getGreeting,
  getRecentTasks,
  getStats,
  getUpcomingTasks,
  getWeeklyActivity,
} from '../utils/taskHelpers';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);
ChartJS.defaults.font.family = "'Plus Jakarta Sans', system-ui, sans-serif";

export default function Dashboard() {
  const { tasks, profile, theme, loadSampleTasks } = useTasks();
  const { openAdd, openView, modals } = useTaskModals();

  // Everything below is recalculated whenever the tasks change.
  const stats = useMemo(() => getStats(tasks), [tasks]);
  const weekly = useMemo(() => getWeeklyActivity(tasks), [tasks]);
  const recent = useMemo(() => getRecentTasks(tasks), [tasks]);
  const upcoming = useMemo(() => getUpcomingTasks(tasks), [tasks]);

  const isDark = theme === 'dark';
  const textColor = isDark ? '#A3A6CC' : '#686D8F';
  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(26,27,59,0.07)';

  const barData = {
    labels: weekly.labels,
    datasets: [
      { label: 'Created', data: weekly.created, backgroundColor: '#2F7BF0', borderRadius: 6, maxBarThickness: 18 },
      { label: 'Completed', data: weekly.completed, backgroundColor: isDark ? '#8B6FFF' : '#6C47FF', borderRadius: 6, maxBarThickness: 18 },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', align: 'end', labels: { color: textColor, usePointStyle: true, boxWidth: 8 } },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: textColor }, border: { display: false } },
      y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: textColor, precision: 0 }, border: { display: false } },
    },
  };

  const doughnutData = {
    labels: ['To Do', 'In Progress', 'Completed'],
    datasets: [
      {
        data: [stats.todo, stats.inProgress, stats.completed],
        backgroundColor: [STATUS_COLORS['To Do'], STATUS_COLORS['In Progress'], isDark ? '#8B6FFF' : STATUS_COLORS.Completed],
        borderColor: isDark ? '#171830' : '#ffffff',
        borderWidth: 3,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: { legend: { position: 'bottom', labels: { color: textColor, usePointStyle: true, boxWidth: 8, padding: 16 } } },
  };

  const firstName = profile.name.trim().split(' ')[0] || 'there';
  const summary =
    stats.total === 0
      ? 'Your workspace is empty. Add your first task to get started.'
      : [
          `You have ${stats.open} open ${stats.open === 1 ? 'task' : 'tasks'}.`,
          stats.dueToday > 0 ? `${stats.dueToday} due today.` : '',
          stats.overdue > 0 ? `${stats.overdue} overdue.` : '',
        ]
          .filter(Boolean)
          .join(' ');

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>
            {getGreeting()}, {firstName}
          </h1>
          <p>{summary}</p>
          <button type="button" className="btn btn-hero" onClick={() => openAdd()}>
            <FiPlus aria-hidden="true" /> New task
          </button>
        </div>
        <ProgressRing value={stats.completion} />
      </section>

      <section className="row g-3 mt-0" aria-label="Task statistics">
        <div className="col-6 col-xl-3">
          <StatCard icon={FiList} tone="violet" label="Total tasks" value={stats.total} />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard icon={FiCheckCircle} tone="purple" label="Completed" value={stats.completed} hint={`${stats.completion}% done`} />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard icon={FiClock} tone="slate" label="Pending" value={stats.todo} hint="Not started yet" />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard icon={FiActivity} tone="blue" label="In progress" value={stats.inProgress} hint="Being worked on" />
        </div>
      </section>

      <section className="row g-3 mt-0">
        <div className="col-lg-8">
          <div className="tf-card h-100">
            <div className="card-head">
              <h2>Weekly activity</h2>
              <span className="text-secondary small">Last 7 days</span>
            </div>
            {stats.total === 0 ? (
              <EmptyState compact icon={FiBarChart2} title="No activity yet" text="Created and completed tasks will appear here." />
            ) : (
              <div className="chart-box">
                <Bar data={barData} options={barOptions} role="img" aria-label="Bar chart of tasks created and completed per day for the last 7 days" />
              </div>
            )}
          </div>
        </div>
        <div className="col-lg-4">
          <div className="tf-card h-100">
            <div className="card-head">
              <h2>Task distribution</h2>
            </div>
            {stats.total === 0 ? (
              <EmptyState compact icon={FiPieChart} title="No tasks to chart" text="Add a task to see how work is split." />
            ) : (
              <div className="chart-box">
                <Doughnut data={doughnutData} options={doughnutOptions} role="img" aria-label="Doughnut chart of tasks by status" />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="row g-3 mt-0">
        <div className="col-lg-6">
          <div className="tf-card h-100">
            <div className="card-head">
              <h2>Recent tasks</h2>
              <Link to="/tasks" className="card-link">View all</Link>
            </div>
            {recent.length === 0 ? (
              <EmptyState compact icon={FiInbox} title="No tasks yet" text="Tasks you add show up here.">
                <button type="button" className="btn btn-primary btn-sm" onClick={() => openAdd()}>Add a task</button>
                <button type="button" className="btn btn-soft btn-sm" onClick={loadSampleTasks}>Load sample tasks</button>
              </EmptyState>
            ) : (
              <div className="list-stack">
                {recent.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    subtitle={`${task.category}, added ${formatDate(task.createdDate, { month: 'short', day: 'numeric' })}`}
                    right={<StatusBadge status={task.status} />}
                    onClick={openView}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-6">
          <div className="tf-card h-100">
            <div className="card-head">
              <h2>Upcoming deadlines</h2>
              <Link to="/calendar" className="card-link">Open calendar</Link>
            </div>
            {upcoming.length === 0 ? (
              <EmptyState compact icon={FiCheckCircle} title="No deadlines ahead" text="Open tasks with due dates will be listed here." />
            ) : (
              <div className="list-stack">
                {upcoming.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    subtitle={formatDate(task.dueDate, { weekday: 'short', month: 'short', day: 'numeric' })}
                    right={<span className={`due-chip due-${getDueTone(task)}`}>{getDueLabel(task)}</span>}
                    onClick={openView}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {modals}
    </>
  );
}
