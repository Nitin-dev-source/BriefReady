import CopyButton from './CopyButton.jsx';
import EmptyState from './EmptyState.jsx';
import StatusBadge from './StatusBadge.jsx';
import { formatQuestionsForCopy } from '../utils/formatters.js';

const PRIORITY_ORDER = ['high', 'medium', 'low'];

export default function ClientQuestions({
  questions,
  isIllustrative,
  onLoadExample,
}) {
  const hasQuestions = questions.length > 0;

  return (
    <section
      id="questions"
      className="section-card"
      aria-labelledby="questions-heading"
    >
      <div className="section-card__header">
        <div className="section-card__title-group">
          <span className="section-icon" aria-hidden="true">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </span>
          <div>
            <h2 id="questions-heading" className="section-card__heading">
              Prioritised Client Questions
            </h2>
            <p className="section-card__description">
              Follow-up questions ordered by project impact so you can clarify risks
              before quoting or building.
              {isIllustrative && ' (Illustrative Example – Not AI Generated)'}
            </p>
          </div>
        </div>

        <div className="section-card__actions">
          <CopyButton
            text={
              hasQuestions ? formatQuestionsForCopy(questions, isIllustrative) : ''
            }
            label="Copy Questions"
            disabled={!hasQuestions}
          />
        </div>
      </div>

      <div className="section-card__body">
        {!hasQuestions ? (
          <EmptyState
            icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            }
            title="No clarification questions yet"
            description="Questions grouped by High, Medium and Low priority will appear here once client requests are analysed."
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
          <div className="questions-groups">
            {PRIORITY_ORDER.map((priority) => {
              const group = questions.filter((q) => q.priority === priority);
              if (group.length === 0) return null;

              return (
                <div key={priority}>
                  <div className="questions-group__header">
                    <StatusBadge variant={priority} />
                    <span className="questions-group__count">
                      {group.length} {group.length === 1 ? 'question' : 'questions'}
                    </span>
                  </div>

                  <ul className="questions-list">
                    {group.map((q, index) => (
                      <li key={q.id} className={`question-card question-card--${priority}`}>
                        <span
                          className={`question-index question-index--${priority}`}
                          aria-hidden="true"
                        >
                          Q{index + 1}
                        </span>
                        <div className="question-card__body">
                          <p className="question-card__text">{q.question}</p>
                          {q.context && (
                            <p className="question-card__context">
                              <strong>Why it matters:</strong> {q.context}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
