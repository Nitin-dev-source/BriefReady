const LABELS = {
  confirmed: 'Confirmed',
  unclear: 'Unclear',
  missing: 'Missing',
  high: 'High priority',
  medium: 'Medium priority',
  low: 'Low priority',
};

export default function StatusBadge({ variant, label }) {
  const displayLabel = label || LABELS[variant] || variant;

  return (
    <span className={`status-badge status-badge--${variant}`}>
      <span className="status-badge__dot" aria-hidden="true" />
      {displayLabel}
    </span>
  );
}
