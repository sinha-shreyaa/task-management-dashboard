// Circular progress indicator used in the dashboard welcome panel.
export default function ProgressRing({ value, size = 124, stroke = 10 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - value / 100);
  const center = size / 2;

  return (
    <div className="ring" style={{ width: size, height: size }} role="img" aria-label={`${value}% of tasks completed`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle className="ring-track" cx={center} cy={center} r={radius} strokeWidth={stroke} fill="none" />
        <circle
          className="ring-value"
          cx={center}
          cy={center}
          r={radius}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </svg>
      <div className="ring-label">
        <strong>{value}%</strong>
        <span>complete</span>
      </div>
    </div>
  );
}
