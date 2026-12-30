import StatusBadge from './StatusBadge.jsx';
import EvidencePanel from './EvidencePanel.jsx';

export default function RequirementCard({ requirement }) {
  return (
    <article className={`req-card req-card--${requirement.status}`}>
      <div className="req-card__top">
        <h4 className="req-card__title">{requirement.title}</h4>
        <StatusBadge variant={requirement.status} />
      </div>
      <p className="req-card__explanation">{requirement.explanation}</p>
      {requirement.evidence && <EvidencePanel quote={requirement.evidence} />}
    </article>
  );
}
