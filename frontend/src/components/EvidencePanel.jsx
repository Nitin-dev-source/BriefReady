export default function EvidencePanel({ quote }) {
  if (!quote) return null;

  return (
    <figure className="evidence-panel">
      <span className="evidence-panel__glyph" aria-hidden="true">&ldquo;</span>
      <figcaption className="evidence-panel__label">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="20 6 9 17 4 12" />
        </svg>
        Verbatim client evidence
      </figcaption>
      <blockquote className="evidence-panel__quote">&ldquo;{quote}&rdquo;</blockquote>
    </figure>
  );
}
