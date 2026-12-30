import { useEffect, useState } from 'react';
import CopyButton from './CopyButton.jsx';
import { BRIEF_FIELDS, formatBriefForCopy } from '../utils/formatters.js';

export default function ProjectBriefEditor({ brief, onSave, isIllustrative }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(brief);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setDraft(brief);
    setIsEditing(false);
  }, [brief]);

  function handleEditStart() {
    setDraft(brief);
    setJustSaved(false);
    setIsEditing(true);
  }

  function handleCancel() {
    setDraft(brief);
    setIsEditing(false);
  }

  function handleSave() {
    const normalized = {};
    BRIEF_FIELDS.forEach(({ key }) => {
      const trimmed = (draft[key] || '').trim();
      normalized[key] = trimmed || 'To be confirmed';
    });
    onSave(normalized);
    setIsEditing(false);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2600);
  }

  function handleFieldChange(key, value) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <section id="brief" className="section-card" aria-labelledby="brief-heading">
      <div className="section-card__header doc-header">
        <div className="section-card__title-group">
          <span className="section-icon section-icon--teal" aria-hidden="true">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="8" y1="13" x2="16" y2="13" />
              <line x1="8" y1="17" x2="13" y2="17" />
            </svg>
          </span>
          <div>
            <h2 id="brief-heading" className="section-card__heading">
              Project Brief
            </h2>
            <p className="section-card__description">
              Review and refine each section before sharing. Missing details remain
              marked as &ldquo;To be confirmed&rdquo;.
              {isIllustrative && ' (Illustrative Example – Not AI Generated)'}
            </p>
          </div>
        </div>

        <div className="section-card__actions">
          {justSaved && (
            <span className="brief-saved-note" role="status">
              Changes saved
            </span>
          )}

          {isEditing ? (
            <>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={handleCancel}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={handleSave}
              >
                Save Changes
              </button>
            </>
          ) : (
            <>
              <CopyButton
                text={formatBriefForCopy(brief, isIllustrative)}
                label="Copy Brief"
              />
              <button
                type="button"
                className="btn btn--navy btn--sm"
                onClick={handleEditStart}
              >
                Edit Brief
              </button>
            </>
          )}
        </div>
      </div>

      <div className="section-card__body">
        <div className="brief-grid">
          {BRIEF_FIELDS.map(({ key, label }, index) => {
            const value = isEditing ? draft[key] : brief[key];
            const isTbc =
              !isEditing &&
              (!value || value.trim().toLowerCase() === 'to be confirmed');
            const sectionNumber = String(index + 1).padStart(2, '0');

            return (
              <div
                key={key}
                className={`brief-field ${isEditing ? 'brief-field--editing' : ''}`}
              >
                {isEditing ? (
                  <>
                    <div className="brief-field__head">
                      <span className="brief-field__index" aria-hidden="true">
                        {sectionNumber}
                      </span>
                      <label htmlFor={`brief-${key}`} className="brief-field__label">
                        {label}
                      </label>
                    </div>
                    <textarea
                      id={`brief-${key}`}
                      className="brief-field__textarea"
                      value={value}
                      onChange={(e) => handleFieldChange(key, e.target.value)}
                      placeholder="To be confirmed"
                      rows={3}
                    />
                  </>
                ) : (
                  <>
                    <div className="brief-field__head">
                      <span className="brief-field__index" aria-hidden="true">
                        {sectionNumber}
                      </span>
                      <span
                        id={`brief-${key}-label`}
                        className="brief-field__label"
                      >
                        {label}
                      </span>
                    </div>
                    <p
                      aria-labelledby={`brief-${key}-label`}
                      className={`brief-field__value ${isTbc ? 'brief-field__value--tbc' : ''
                        }`}
                    >
                      {value || 'To be confirmed'}
                    </p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
