export default function StatCard({ icon: Icon, label, value, hint, tone = 'violet' }) {
  return (
    <div className="stat-card tf-card">
      <span className={`stat-icon tone-${tone}`} aria-hidden="true">
        <Icon />
      </span>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {hint && <div className="stat-hint">{hint}</div>}
      </div>
    </div>
  );
}
