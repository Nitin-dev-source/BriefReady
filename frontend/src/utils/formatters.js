export const BRIEF_FIELDS = [
  { key: 'overview', label: 'Project Overview' },
  { key: 'objectives', label: 'Project Objectives' },
  { key: 'scopeAndDeliverables', label: 'Scope & Deliverables' },
  { key: 'functionalRequirements', label: 'Functional Requirements' },
  { key: 'constraintsAndDeadlines', label: 'Constraints & Deadlines' },
  { key: 'dependencies', label: 'Dependencies' },
  { key: 'acceptanceCriteria', label: 'Acceptance Criteria' },
  { key: 'unresolvedDecisions', label: 'Unresolved Decisions' },
];

export const EMPTY_BRIEF = {
  overview: 'To be confirmed',
  objectives: 'To be confirmed',
  scopeAndDeliverables: 'To be confirmed',
  functionalRequirements: 'To be confirmed',
  constraintsAndDeadlines: 'To be confirmed',
  dependencies: 'To be confirmed',
  acceptanceCriteria: 'To be confirmed',
  unresolvedDecisions: 'To be confirmed',
};

export function formatBriefForCopy(brief, isIllustrative = false) {
  const lines = [
    isIllustrative
      ? 'PROJECT BRIEF (Illustrative Example – Not AI Generated)'
      : 'PROJECT BRIEF',
    '',
  ];

  BRIEF_FIELDS.forEach(({ key, label }) => {
    const value = (brief[key] || '').trim() || 'To be confirmed';
    lines.push(`${label}:`);
    lines.push(value);
    lines.push('');
  });

  return lines.join('\n').trim();
}

export function formatChecklistForCopy(items, isIllustrative = false) {
  const lines = [
    isIllustrative
      ? 'DELIVERABLES CHECKLIST (Illustrative Example – Not AI Generated)'
      : 'DELIVERABLES CHECKLIST',
    '',
  ];

  items.forEach((item) => {
    const mark = item.completed ? '[x]' : '[ ]';
    lines.push(`${mark} ${item.title}`);
    if (item.detail) {
      lines.push(`    ${item.detail}`);
    }
  });

  return lines.join('\n').trim();
}

export function formatQuestionsForCopy(questions, isIllustrative = false) {
  const lines = [
    isIllustrative
      ? 'PRIORITISED CLIENT CLARIFICATION QUESTIONS (Illustrative Example – Not AI Generated)'
      : 'PRIORITISED CLIENT CLARIFICATION QUESTIONS',
    '',
  ];

  ['high', 'medium', 'low'].forEach((priority) => {
    const group = questions.filter((q) => q.priority === priority);
    if (group.length === 0) return;
    lines.push(`${priority.toUpperCase()} PRIORITY:`);
    group.forEach((q, idx) => {
      lines.push(`${idx + 1}. ${q.question}`);
      if (q.context) {
        lines.push(`   Why it matters: ${q.context}`);
      }
    });
    lines.push('');
  });

  return lines.join('\n').trim();
}
