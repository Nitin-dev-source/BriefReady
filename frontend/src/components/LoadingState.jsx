export default function LoadingState({ label = 'Analysing client request...' }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <div className="loading-state__header">
        <span className="spinner" aria-hidden="true" />
        <span>{label}</span>
      </div>
      <div className="skeleton-line skeleton-line--medium" aria-hidden="true" />
      <div className="skeleton-line" aria-hidden="true" />
      <div className="skeleton-line skeleton-line--short" aria-hidden="true" />
    </div>
  );
}
