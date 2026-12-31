import CopyButton from './CopyButton.jsx';
import EmptyState from './EmptyState.jsx';
import { formatChecklistForCopy } from '../utils/formatters.js';

export default function DeliverablesChecklist({
  items,
  onToggleItem,
  isIllustrative,
  onLoadExample,
}) {
  const hasItems = items.length > 0;
  const completedCount = items.filter((item) => item.completed).length;
  const progressPercent = hasItems
    ? Math.round((completedCount / items.length) * 100)
    : 0;

  return (
    <section
      id="deliverables"
      className="section-card"
      aria-labelledby="deliverables-heading"
    >
      <div className="section-card__header">
        <div className="section-card__title-group">
          <span className="section-icon" aria-hidden="true">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 11 12 14 22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
          </span>
          <div>
            <h2 id="deliverables-heading" className="section-card__heading">
              Deliverables Checklist
            </h2>
            <p className="section-card__description">
              Track agreed project deliverables as scope items are confirmed and
              completed.
              {isIllustrative && ' (Illustrative Example – Not AI Generated)'}
            </p>
          </div>
        </div>

        <div className="section-card__actions">
          <CopyButton
            text={hasItems ? formatChecklistForCopy(items, isIllustrative) : ''}
            label="Copy Checklist"
            disabled={!hasItems}
          />
        </div>
      </div>

      <div className="section-card__body">
        {!hasItems ? (
          <EmptyState
            icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 11 12 14 22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            }
            title="No deliverables generated yet"
            description="Paste a client request above and click Analyse Request to generate project deliverables. You can also load the illustrative example to preview checklist interactions."
            action={
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={onLoadExample}
              >
                Load Illustrative Example
              </button>
            }
          />
        ) : (
          <>
            <div className="checklist-progress">
              <span className="checklist-progress__percent" aria-hidden="true">
                {progressPercent}%
              </span>
              <div className="checklist-progress__track">
                <div
                  className="checklist-progress__bar"
                  role="progressbar"
                  aria-valuenow={progressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Deliverables completion progress"
                >
                  <div
                    className="checklist-progress__fill"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className="checklist-progress__label">
                  {completedCount} of {items.length} deliverables completed
                </span>
              </div>
            </div>

            <ul className="checklist-items">
              {items.map((item) => (
                <li key={item.id}>
                  <label
                    className={`checklist-item ${
                      item.completed ? 'checklist-item--done' : ''
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="checklist-item__checkbox"
                      checked={item.completed}
                      onChange={() => onToggleItem(item.id)}
                    />
                    <span className="checklist-item__box" aria-hidden="true">
                      {item.completed && (
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </span>
                    <span className="checklist-item__content">
                      <span className="checklist-item__title">{item.title}</span>
                      {item.detail && (
                        <span className="checklist-item__detail">{item.detail}</span>
                      )}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
