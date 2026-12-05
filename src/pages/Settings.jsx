import { useState } from 'react';
import { FiDownload, FiMoon, FiRefreshCw, FiSun, FiTrash2 } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import ConfirmModal from '../components/ConfirmModal';
import { exportTasksToCSV } from '../utils/exportCSV';
import { getInitials } from '../utils/taskHelpers';

const NOTIFICATION_OPTIONS = [
  { key: 'dueSoon', title: 'Due soon alerts', text: 'Show tasks due within 2 days in the bell menu.' },
  { key: 'overdue', title: 'Overdue alerts', text: 'Show tasks that have passed their due date in the bell menu.' },
  { key: 'weeklySummary', title: 'Weekly summary', text: 'Saved as a preference. TaskFlow has no server, so no summary is sent.' },
  { key: 'emailDigest', title: 'Email digest', text: 'Saved as a preference. TaskFlow has no server, so no emails are sent.' },
];

export default function Settings() {
  const {
    tasks, theme, setTheme, profile, setProfile, notificationPrefs, setNotificationPrefs,
    clearAllTasks, loadSampleTasks, showToast,
  } = useTasks();

  const [form, setForm] = useState(profile);
  const [errors, setErrors] = useState({});
  const [confirm, setConfirm] = useState(null); // 'clear' | 'sample' | null

  const handleProfileChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleProfileSave = (event) => {
    event.preventDefault();
    const found = {};
    if (!form.name.trim()) found.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = 'Enter a valid email address.';
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    const clean = { name: form.name.trim(), email: form.email.trim(), role: form.role.trim() || 'Member' };
    setProfile(clean);
    setForm(clean);
    showToast('Profile saved');
  };

  const handleThemeChange = (next) => {
    setTheme(next);
    showToast(`${next === 'dark' ? 'Dark' : 'Light'} mode on`, 'info');
  };

  const handleExport = () => {
    const count = exportTasksToCSV(tasks);
    showToast(`Exported ${count} ${count === 1 ? 'task' : 'tasks'} to CSV`, 'info');
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Everything is saved on this device in your browser.</p>
        </div>
      </div>

      <div className="settings-stack">
        {/* Appearance */}
        <section className="tf-card">
          <div className="card-head"><h2>Appearance</h2></div>
          <div className="theme-tiles">
            {[
              { value: 'light', label: 'Light', icon: FiSun },
              { value: 'dark', label: 'Dark', icon: FiMoon },
            ].map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                className={`theme-tile ${theme === value ? 'active' : ''}`}
                aria-pressed={theme === value}
                onClick={() => handleThemeChange(value)}
              >
                <Icon aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Profile */}
        <section className="tf-card">
          <div className="card-head"><h2>Profile</h2></div>
          <div className="profile-preview">
            <span className="avatar avatar-lg">{getInitials(form.name)}</span>
            <div>
              <strong>{form.name || 'Your name'}</strong>
              <div className="text-secondary small">{form.role || 'Member'}</div>
            </div>
          </div>
          <form onSubmit={handleProfileSave} noValidate>
            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="profile-name" className="form-label">Full name</label>
                <input id="profile-name" name="name" className={`form-control ${errors.name ? 'is-invalid' : ''}`} value={form.name} onChange={handleProfileChange} />
                {errors.name && <div className="invalid-feedback">{errors.name}</div>}
              </div>
              <div className="col-md-6">
                <label htmlFor="profile-email" className="form-label">Email</label>
                <input id="profile-email" name="email" type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} value={form.email} onChange={handleProfileChange} />
                {errors.email && <div className="invalid-feedback">{errors.email}</div>}
              </div>
              <div className="col-12">
                <label htmlFor="profile-role" className="form-label">Role</label>
                <input id="profile-role" name="role" className="form-control" value={form.role} onChange={handleProfileChange} placeholder="e.g. Student, Designer" />
              </div>
            </div>
            <button type="submit" className="btn btn-primary mt-3">Save profile</button>
          </form>
        </section>

        {/* Notifications */}
        <section className="tf-card">
          <div className="card-head"><h2>Notifications</h2></div>
          {NOTIFICATION_OPTIONS.map(({ key, title, text }) => (
            <div className="setting-row" key={key}>
              <label htmlFor={`pref-${key}`}>
                <span className="setting-title">{title}</span>
                <span className="setting-desc">{text}</span>
              </label>
              <div className="form-check form-switch m-0">
                <input
                  id={`pref-${key}`}
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  checked={notificationPrefs[key]}
                  onChange={(event) => setNotificationPrefs((current) => ({ ...current, [key]: event.target.checked }))}
                />
              </div>
            </div>
          ))}
        </section>

        {/* Data */}
        <section className="tf-card">
          <div className="card-head"><h2>Your data</h2></div>
          <p className="text-secondary">
            You have {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} stored in this browser.
          </p>
          <div className="d-flex flex-wrap gap-2">
            <button type="button" className="btn btn-soft" onClick={handleExport} disabled={tasks.length === 0}>
              <FiDownload aria-hidden="true" /> Export all as CSV
            </button>
            <button type="button" className="btn btn-soft" onClick={() => setConfirm('sample')}>
              <FiRefreshCw aria-hidden="true" /> Load sample tasks
            </button>
            <button type="button" className="btn btn-outline-danger" onClick={() => setConfirm('clear')} disabled={tasks.length === 0}>
              <FiTrash2 aria-hidden="true" /> Clear all tasks
            </button>
          </div>
        </section>
      </div>

      {confirm === 'clear' && (
        <ConfirmModal
          title="Clear all tasks?"
          message={`All ${tasks.length} tasks will be permanently deleted from this browser. This can’t be undone.`}
          confirmLabel="Clear all tasks"
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            clearAllTasks();
            setConfirm(null);
          }}
        />
      )}
      {confirm === 'sample' && (
        <ConfirmModal
          title="Load sample tasks?"
          message="This replaces your current tasks with the sample set."
          confirmLabel="Replace with samples"
          danger={false}
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            loadSampleTasks();
            setConfirm(null);
          }}
        />
      )}
    </>
  );
}
