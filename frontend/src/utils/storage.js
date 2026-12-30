import { BRIEF_FIELDS, EMPTY_BRIEF } from './formatters.js';

export const WORKSPACE_STORAGE_KEY = 'briefready_workspace_v1';
const STORAGE_VERSION = 1;

const VALID_REQUIREMENT_STATUSES = new Set(['confirmed', 'unclear', 'missing']);
const VALID_QUESTION_PRIORITIES = new Set(['high', 'medium', 'low']);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function sanitizeRequirements(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item) =>
      isPlainObject(item) &&
      typeof item.id === 'string' &&
      item.id.length > 0 &&
      VALID_REQUIREMENT_STATUSES.has(item.status) &&
      typeof item.title === 'string' &&
      typeof item.explanation === 'string' &&
      (item.evidence === null || typeof item.evidence === 'string')
  );
}

function sanitizeContradictions(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item) =>
      isPlainObject(item) &&
      typeof item.id === 'string' &&
      item.id.length > 0 &&
      typeof item.statementA === 'string' &&
      typeof item.statementB === 'string' &&
      typeof item.explanation === 'string'
  );
}

function sanitizeBrief(raw) {
  const normalized = { ...EMPTY_BRIEF };
  if (!isPlainObject(raw)) return normalized;

  BRIEF_FIELDS.forEach(({ key }) => {
    const val = raw[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      normalized[key] = val;
    }
  });

  return normalized;
}

function sanitizeDeliverables(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item) =>
        isPlainObject(item) &&
        typeof item.id === 'string' &&
        item.id.length > 0 &&
        typeof item.title === 'string'
    )
    .map((item) => ({
      id: item.id,
      title: item.title,
      detail: typeof item.detail === 'string' ? item.detail : '',
      completed: Boolean(item.completed),
    }));
}

function sanitizeQuestions(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item) =>
        isPlainObject(item) &&
        typeof item.id === 'string' &&
        item.id.length > 0 &&
        VALID_QUESTION_PRIORITIES.has(item.priority) &&
        typeof item.question === 'string'
    )
    .map((item) => ({
      id: item.id,
      priority: item.priority,
      question: item.question,
      context: typeof item.context === 'string' ? item.context : '',
    }));
}

export function isWorkspaceEmpty(workspace) {
  if (!isPlainObject(workspace)) return true;

  const hasText =
    typeof workspace.requestText === 'string' &&
    workspace.requestText.length > 0;
  const hasAnalysis =
    Array.isArray(workspace.requirements) && workspace.requirements.length > 0;
  const hasContradictions =
    Array.isArray(workspace.contradictions) &&
    workspace.contradictions.length > 0;
  const hasDeliverables =
    Array.isArray(workspace.deliverables) && workspace.deliverables.length > 0;
  const hasQuestions =
    Array.isArray(workspace.questions) && workspace.questions.length > 0;
  const hasEditedBrief =
    isPlainObject(workspace.brief) &&
    BRIEF_FIELDS.some(
      ({ key }) =>
        typeof workspace.brief[key] === 'string' &&
        workspace.brief[key].trim() !== EMPTY_BRIEF[key]
    );

  return (
    !hasText &&
    !hasAnalysis &&
    !hasContradictions &&
    !hasDeliverables &&
    !hasQuestions &&
    !hasEditedBrief
  );
}

export function validateWorkspace(raw) {
  if (!isPlainObject(raw) || raw.version !== STORAGE_VERSION) {
    return null;
  }

  return {
    requestText: typeof raw.requestText === 'string' ? raw.requestText : '',
    isIllustrative: Boolean(raw.isIllustrative),
    requirements: sanitizeRequirements(raw.requirements),
    contradictions: sanitizeContradictions(raw.contradictions),
    brief: sanitizeBrief(raw.brief),
    deliverables: sanitizeDeliverables(raw.deliverables),
    questions: sanitizeQuestions(raw.questions),
  };
}

export function loadWorkspace() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }

    const serialized = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!serialized) return null;

    const parsed = JSON.parse(serialized);
    return validateWorkspace(parsed);
  } catch {
    return null;
  }
}

export function saveWorkspace(workspace) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }

    if (isWorkspaceEmpty(workspace)) {
      window.localStorage.removeItem(WORKSPACE_STORAGE_KEY);
      return true;
    }

    const payload = {
      version: STORAGE_VERSION,
      requestText: workspace.requestText,
      isIllustrative: Boolean(workspace.isIllustrative),
      requirements: workspace.requirements,
      contradictions: workspace.contradictions,
      brief: workspace.brief,
      deliverables: workspace.deliverables,
      questions: workspace.questions,
    };

    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearWorkspace() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.removeItem(WORKSPACE_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
