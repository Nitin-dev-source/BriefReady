import { useState } from 'react';
import RequirementCard from './RequirementCard.jsx';
import EmptyState from './EmptyState.jsx';
import LoadingState from './LoadingState.jsx';

const GROUPS = [
  {
    key: 'confirmed',
    title: 'Confirmed',
    subtitle: 'Explicitly stated by the client.',
  },
  {
    key: 'unclear',
    title: 'Unclear',
    subtitle: 'Ambiguous wording or insufficient detail.',
  },
  {
    key: 'missing',
    title: 'Missing',
    subtitle: 'Important information not yet provided.',
  },
];

export default function AnalysisResults({
  requirements,
  contradictions = [],
  isLoading,
  isIllustrative,
  onLoadExample,
}) {
  const [activeFilter, setActiveFilter] = useState('all');

  const counts = {
    confirmed: requirements.filter((r) => r.status === 'confirmed').length,
    unclear: requirements.filter((r) => r.status === 'unclear').length,
    missing: requirements.filter((r) => r.status === 'missing').length,
  };

  const hasResults = requirements.length > 0;
  const visibleGroups =
    activeFilter === 'all' ? GROUPS : GROUPS.filter((g) => g.key === activeFilter);

  return (
    <section id="analysis" className="section-card" aria-labelledby="analysis-heading">
      <div className="section-card__header">
        <div className="section-card__title-group">
          <span className="section-icon" aria-hidden="true">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <div>
            <h2 id="analysis-heading" className="section-card__heading">
              Requirement Analysis
            </h2>
            <p className="section-card__description">
              Requirements separated into Confirmed, Unclear and Missing with original
              phrase evidence.
              {isIllustrative && ' (Illustrative Example – Not AI Generated)'}
            </p>
          </div>
        </div>

        {hasResults && (
          <div className="filter-tabs" role="tablist" aria-label="Filter requirement categories">
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === 'all'}
              className={`filter-tab ${activeFilter === 'all' ? 'filter-tab--active' : ''}`}
              onClick={() => setActiveFilter('all')}
            >
              All ({requirements.length})
            </button>
            {GROUPS.map((group) => (
              <button
                key={group.key}
                type="button"
                role="tab"
                aria-selected={activeFilter === group.key}
                className={`filter-tab ${
                  activeFilter === group.key ? 'filter-tab--active' : ''
                }`}
                onClick={() => setActiveFilter(group.key)}
              >
                {group.title} ({counts[group.key]})
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="section-card__body">
        {isLoading ? (
          <LoadingState label="Analysing client request for confirmed, unclear, and missing details..." />
        ) : !hasResults ? (
          <EmptyState
            icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            }
            title="No analysis results yet"
            description="Paste a client request above and click Analyse Request to extract Confirmed, Unclear, and Missing requirements with verbatim evidence. No fabricated results are displayed."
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
            <div className="analysis-summary-strip">
              {GROUPS.map((group) => (
                <button
                  key={group.key}
                  type="button"
                  className={`summary-pill summary-pill--${group.key} ${
                    activeFilter === group.key ? 'summary-pill--active' : ''
                  }`}
                  onClick={() =>
                    setActiveFilter((prev) => (prev === group.key ? 'all' : group.key))
                  }
                >
                  <span className="summary-pill__meta">
                    <span className="summary-pill__label">{group.title}</span>
                    <span className="summary-pill__hint">{group.subtitle}</span>
                  </span>
                  <span
                    className={`summary-pill__count summary-pill__count--${group.key}`}
                  >
                    {counts[group.key]}
                  </span>
                </button>
              ))}
            </div>

            <div
              className={`analysis-columns ${
                visibleGroups.length === 1 ? 'analysis-columns--single' : ''
              }`}
            >
              {visibleGroups.map((group) => {
                const items = requirements.filter((r) => r.status === group.key);
                return (
                  <div
                    key={group.key}
                    className={`analysis-group analysis-group--${group.key}`}
                  >
                    <div
                      className={`analysis-group__header analysis-group__header--${group.key}`}
                    >
                      <span
                        className={`category-icon category-icon--${group.key}`}
                        aria-hidden="true"
                      >
                        {group.key === 'confirmed' ? (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        ) : group.key === 'unclear' ? (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                            <line x1="12" y1="9" x2="12" y2="13" />
                            <line x1="12" y1="17" x2="12.01" y2="17" />
                          </svg>
                        ) : (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="8" x2="12" y2="12" />
                            <line x1="12" y1="16" x2="12.01" y2="16" />
                          </svg>
                        )}
                      </span>
                      <div>
                        <h3 className="analysis-group__title">{group.title}</h3>
                        <p className="analysis-group__subtitle">{group.subtitle}</p>
                      </div>
                    </div>

                    {items.map((req) => (
                      <RequirementCard key={req.id} requirement={req} />
                    ))}
                  </div>
                );
              })}
            </div>

            {contradictions.length > 0 && (
              <div
                className="contradictions-panel"
                role="region"
                aria-label="Detected contradictions"
              >
                <h3 className="contradictions-panel__title">
                  Detected Contradictions ({contradictions.length})
                </h3>
                {contradictions.map((item) => (
                  <div key={item.id} className="req-card">
                    <p className="req-card__explanation">
                      <strong>Statement A:</strong> &ldquo;{item.statementA}&rdquo;
                    </p>
                    <p className="req-card__explanation">
                      <strong>Statement B:</strong> &ldquo;{item.statementB}&rdquo;
                    </p>
                    <p className="req-card__explanation">{item.explanation}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
