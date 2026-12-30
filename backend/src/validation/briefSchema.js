import { z } from 'zod';

export const MIN_REQUEST_LENGTH = 20;
export const MAX_REQUEST_LENGTH = 10000;

export const analyzeRequestSchema = z.object({
  requestText: z
    .string({ error: 'requestText must be a string.' })
    .refine((val) => val.trim().length >= MIN_REQUEST_LENGTH, {
      message: `Please enter at least ${MIN_REQUEST_LENGTH} characters so the client request has enough context to analyse.`,
    })
    .refine((val) => val.length <= MAX_REQUEST_LENGTH, {
      message: `Client request must not exceed ${MAX_REQUEST_LENGTH.toLocaleString()} characters.`,
    }),
});

const requirementSchema = z.object({
  id: z.string().min(1),
  status: z.enum(['confirmed', 'unclear', 'missing']),
  title: z.string().min(1),
  explanation: z.string().min(1),
  evidence: z.string().nullable().default(null),
});

const contradictionSchema = z.object({
  id: z.string().min(1),
  statementA: z.string().min(1),
  statementB: z.string().min(1),
  explanation: z.string().min(1),
});

const briefFieldsSchema = z.object({
  overview: z.string().default('To be confirmed'),
  objectives: z.string().default('To be confirmed'),
  scopeAndDeliverables: z.string().default('To be confirmed'),
  functionalRequirements: z.string().default('To be confirmed'),
  constraintsAndDeadlines: z.string().default('To be confirmed'),
  dependencies: z.string().default('To be confirmed'),
  acceptanceCriteria: z.string().default('To be confirmed'),
  unresolvedDecisions: z.string().default('To be confirmed'),
});

const deliverableSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  detail: z.string().default(''),
  completed: z.boolean().default(false),
});

const questionSchema = z.object({
  id: z.string().min(1),
  priority: z.enum(['high', 'medium', 'low']),
  question: z.string().min(1),
  context: z.string().default(''),
});

export const aiAnalysisOutputSchema = z.object({
  requirements: z.array(requirementSchema).min(1),
  contradictions: z.array(contradictionSchema).default([]),
  brief: briefFieldsSchema,
  deliverables: z.array(deliverableSchema).default([]),
  questions: z.array(questionSchema).default([]),
});

export const BRIEF_JSON_SCHEMA = {
  type: 'object',
  properties: {
    requirements: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          status: { type: 'string', enum: ['confirmed', 'unclear', 'missing'] },
          title: { type: 'string' },
          explanation: { type: 'string' },
          evidence: { type: ['string', 'null'] },
        },
        required: ['id', 'status', 'title', 'explanation', 'evidence'],
      },
    },
    contradictions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          statementA: { type: 'string' },
          statementB: { type: 'string' },
          explanation: { type: 'string' },
        },
        required: ['id', 'statementA', 'statementB', 'explanation'],
      },
    },
    brief: {
      type: 'object',
      properties: {
        overview: { type: 'string' },
        objectives: { type: 'string' },
        scopeAndDeliverables: { type: 'string' },
        functionalRequirements: { type: 'string' },
        constraintsAndDeadlines: { type: 'string' },
        dependencies: { type: 'string' },
        acceptanceCriteria: { type: 'string' },
        unresolvedDecisions: { type: 'string' },
      },
      required: [
        'overview',
        'objectives',
        'scopeAndDeliverables',
        'functionalRequirements',
        'constraintsAndDeadlines',
        'dependencies',
        'acceptanceCriteria',
        'unresolvedDecisions',
      ],
    },
    deliverables: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          detail: { type: 'string' },
          completed: { type: 'boolean' },
        },
        required: ['id', 'title', 'detail', 'completed'],
      },
    },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          priority: { type: 'string', enum: ['high', 'medium', 'low'] },
          question: { type: 'string' },
          context: { type: 'string' },
        },
        required: ['id', 'priority', 'question', 'context'],
      },
    },
  },
  required: ['requirements', 'contradictions', 'brief', 'deliverables', 'questions'],
};

function normalizeWhitespace(text) {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * Verifies that quoted evidence phrases genuinely exist inside the original
 * client request. Any item marked "confirmed" without traceable verbatim
 * evidence is downgraded to "unclear" so assumptions never masquerade as
 * confirmed client requirements.
 */
export function verifyEvidenceAgainstSource(analysis, originalRequest) {
  const normalizedSource = normalizeWhitespace(originalRequest);
  let evidenceVerifiedCount = 0;
  let downgradedCount = 0;

  const verifiedRequirements = analysis.requirements.map((req) => {
    if (req.status === 'missing') {
      return { ...req, evidence: null };
    }

    const rawEvidence = typeof req.evidence === 'string' ? req.evidence.trim() : '';
    const isTraceable =
      rawEvidence.length > 0 &&
      normalizedSource.includes(normalizeWhitespace(rawEvidence));

    if (isTraceable) {
      evidenceVerifiedCount += 1;
      return { ...req, evidence: rawEvidence };
    }

    if (req.status === 'confirmed') {
      downgradedCount += 1;
      return {
        ...req,
        status: 'unclear',
        evidence: null,
        explanation: `${req.explanation} (Note: Automatically moved from Confirmed to Unclear because the exact supporting quote could not be verified in the original request.)`,
      };
    }

    return { ...req, evidence: null };
  });

  // Never allow blank brief fields — default to "To be confirmed"
  const normalizedBrief = Object.fromEntries(
    Object.entries(analysis.brief).map(([key, value]) => [
      key,
      typeof value === 'string' && value.trim().length > 0
        ? value.trim()
        : 'To be confirmed',
    ])
  );

  // Always force deliverables to start unchecked
  const normalizedDeliverables = analysis.deliverables.map((item) => ({
    ...item,
    completed: false,
  }));

  return {
    analysis: {
      ...analysis,
      requirements: verifiedRequirements,
      brief: normalizedBrief,
      deliverables: normalizedDeliverables,
    },
    evidenceVerifiedCount,
    downgradedCount,
  };
}
