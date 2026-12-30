export default function WorkspaceHeader({
  isIllustrative,
  onLoadExample,
  onResetWorkspace,
}) {
  return (
    <section id="top" className="workspace-intro">
      <div className="workspace-intro__content">
        <p className="workspace-intro__eyebrow">
          Evidence-First AI Workspace
        </p>
        <h1 className="workspace-intro__title">
          Turn Unclear Requests Into{' '}
          <span className="title-highlight">Clear Project Briefs.</span>
        </h1>
        <p className="workspace-intro__subtitle">
          Paste a client&apos;s project request. Identify what is confirmed, what
          needs clarification and what information is still missing — with every
          confirmed claim tied to verbatim source evidence.
        </p>

        <ol className="workflow-track" aria-label="BriefReady workflow">
          <li className="workflow-pill">
            <span className="workflow-pill__num" aria-hidden="true">1</span>
            <span>Paste client request</span>
          </li>
          <li className="workflow-connector" aria-hidden="true">→</li>
          <li className="workflow-pill">
            <span className="workflow-pill__num" aria-hidden="true">2</span>
            <span>Verify exact evidence</span>
          </li>
          <li className="workflow-connector" aria-hidden="true">→</li>
          <li className="workflow-pill">
            <span className="workflow-pill__num" aria-hidden="true">3</span>
            <span>Edit &amp; share brief</span>
          </li>
        </ol>
      </div>

      <div className="workspace-intro__actions">
        {isIllustrative ? (
          <button
            type="button"
            className="btn btn--hero-glass"
            onClick={onResetWorkspace}
          >
            Exit Example Preview
          </button>
        ) : (
          <button
            type="button"
            className="btn btn--hero-glass"
            onClick={onLoadExample}
          >
            Load Illustrative Example
          </button>
        )}
      </div>
    </section>
  );
}
