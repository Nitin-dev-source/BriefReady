import CharacterCounter from './CharacterCounter.jsx';

const MAX_RECOMMENDED_CHARS = 10000;

const EXAMPLE_PLACEHOLDER = `Paste the client's original email, WhatsApp message, or project note here...

Example:
"We need a new website for our clinic ASAP. Patients should be able to book appointments online and see doctor profiles. We already have a logo. Keep it modern and mobile-friendly. Let's discuss budget after you share a plan."`;

export default function RequestInput({
  value,
  onChange,
  onClear,
  onAnalyse,
  validationError,
  analysisError,
  analysisNotice,
  isLoading,
}) {
  return (
    <section id="request" className="section-card section-card--studio" aria-labelledby="request-heading">
      <div className="section-card__header">
        <div className="section-card__title-group">
          <span className="section-icon section-icon--teal" aria-hidden="true">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </span>
          <div>
            <h2 id="request-heading" className="section-card__heading">
              Original Client Request
            </h2>
            <p className="section-card__description">
              Your original message is preserved verbatim so every requirement stays
              traceable to client wording.
            </p>
          </div>
        </div>
        <span className="studio-badge">Untrusted Input · Preserved Verbatim</span>
      </div>

      <div className="section-card__body">
        <div className="input-label-row">
          <label htmlFor="client-request-input" className="input-label">
            Original Client Request
          </label>
          <CharacterCounter count={value.length} maxLength={MAX_RECOMMENDED_CHARS} />
        </div>

        <textarea
          id="client-request-input"
          className={`request-textarea ${
            validationError ? 'request-textarea--error' : ''
          }`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={EXAMPLE_PLACEHOLDER}
          rows={8}
          aria-invalid={Boolean(validationError)}
          aria-describedby={
            validationError ? 'request-validation-error' : 'request-helper-text'
          }
        />

        {validationError && (
          <p
            id="request-validation-error"
            className="field-error"
            role="alert"
          >
            {validationError}
          </p>
        )}

        {analysisError && (
          <div
            className="notice-banner notice-banner--error"
            role="alert"
            style={{ marginTop: '0.75rem' }}
          >
            <span>
              <span className="notice-banner__title">Analysis unavailable: </span>
              {analysisError}
            </span>
          </div>
        )}

        {analysisNotice && (
          <div
            className="notice-banner notice-banner--info"
            role="status"
            style={{ marginTop: '0.75rem' }}
          >
            <span>
              <span className="notice-banner__title">Analysis complete: </span>
              {analysisNotice}
            </span>
          </div>
        )}

        <div className="request-footer">
          <p id="request-helper-text" className="request-hint">
            Tip: Include raw emails or chat notes as-is. Assumptions are never
            treated as confirmed requirements.
          </p>

          <div className="request-actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onClear}
              disabled={isLoading || value.length === 0}
            >
              Clear
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={onAnalyse}
              disabled={isLoading}
            >
              {isLoading ? 'Analysing...' : 'Analyse Request'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
