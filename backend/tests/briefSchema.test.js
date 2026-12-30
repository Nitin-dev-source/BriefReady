import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeRequestSchema,
  aiAnalysisOutputSchema,
  verifyEvidenceAgainstSource,
  MIN_REQUEST_LENGTH,
  MAX_REQUEST_LENGTH,
} from '../src/validation/briefSchema.js';

const SAMPLE_REQUEST =
  'We need a modern website for a small restaurant with menu page, contact page, and online table booking.';

describe('analyzeRequestSchema (Input Validation)', () => {
  it('accepts a valid client request and preserves original wording', () => {
    const raw = `  ${SAMPLE_REQUEST}  `;
    const result = analyzeRequestSchema.safeParse({ requestText: raw });
    assert.equal(result.success, true);
    assert.equal(result.data.requestText, raw);
  });

  it('rejects empty and whitespace-only requests', () => {
    assert.equal(analyzeRequestSchema.safeParse({ requestText: '' }).success, false);
    assert.equal(analyzeRequestSchema.safeParse({ requestText: '   \n\t  ' }).success, false);
  });

  it('rejects requests shorter than minimum length', () => {
    const shortText = 'a'.repeat(MIN_REQUEST_LENGTH - 1);
    const result = analyzeRequestSchema.safeParse({ requestText: shortText });
    assert.equal(result.success, false);
  });

  it('rejects requests exceeding maximum length', () => {
    const longText = 'a'.repeat(MAX_REQUEST_LENGTH + 1);
    const result = analyzeRequestSchema.safeParse({ requestText: longText });
    assert.equal(result.success, false);
  });

  it('rejects invalid input types safely', () => {
    assert.equal(analyzeRequestSchema.safeParse({ requestText: 12345 }).success, false);
    assert.equal(analyzeRequestSchema.safeParse({ requestText: null }).success, false);
    assert.equal(analyzeRequestSchema.safeParse({ requestText: ['hello'] }).success, false);
    assert.equal(analyzeRequestSchema.safeParse({}).success, false);
  });
});

describe('verifyEvidenceAgainstSource (Evidence-First Rules)', () => {
  it('keeps confirmed requirement when evidence quote is verbatim in source', () => {
    const parsed = aiAnalysisOutputSchema.parse({
      requirements: [
        {
          id: 'r1',
          status: 'confirmed',
          title: 'Online table booking',
          explanation: 'Directly requested by client.',
          evidence: 'online table booking',
        },
      ],
      contradictions: [],
      brief: { overview: 'Restaurant site' },
      deliverables: [],
      questions: [],
    });

    const { analysis, evidenceVerifiedCount, downgradedCount } =
      verifyEvidenceAgainstSource(parsed, SAMPLE_REQUEST);

    assert.equal(analysis.requirements[0].status, 'confirmed');
    assert.equal(analysis.requirements[0].evidence, 'online table booking');
    assert.equal(evidenceVerifiedCount, 1);
    assert.equal(downgradedCount, 0);
  });

  it('downgrades confirmed item to unclear when quote is fabricated or non-contiguous', () => {
    const parsed = aiAnalysisOutputSchema.parse({
      requirements: [
        {
          id: 'r-fake',
          status: 'confirmed',
          title: 'Mobile app for iOS',
          explanation: 'AI assumed an app.',
          evidence: 'native iOS app with push notifications',
        },
        {
          id: 'r-ellipsis',
          status: 'confirmed',
          title: 'Modern restaurant booking',
          explanation: 'Combined non-contiguous phrases.',
          evidence: 'modern website ... online table booking',
        },
      ],
      contradictions: [],
      brief: {},
      deliverables: [],
      questions: [],
    });

    const { analysis, evidenceVerifiedCount, downgradedCount } =
      verifyEvidenceAgainstSource(parsed, SAMPLE_REQUEST);

    assert.equal(analysis.requirements[0].status, 'unclear');
    assert.equal(analysis.requirements[0].evidence, null);
    assert.equal(analysis.requirements[1].status, 'unclear');
    assert.equal(analysis.requirements[1].evidence, null);
    assert.equal(evidenceVerifiedCount, 0);
    assert.equal(downgradedCount, 2);
  });

  it('strips evidence from missing requirements and normalizes blank brief fields', () => {
    const parsed = aiAnalysisOutputSchema.parse({
      requirements: [
        {
          id: 'r-miss',
          status: 'missing',
          title: 'Budget',
          explanation: 'Not mentioned.',
          evidence: 'should never be kept',
        },
      ],
      contradictions: [],
      brief: {
        overview: '   ',
        objectives: '',
      },
      deliverables: [
        { id: 'd1', title: 'Menu page', detail: 'TBC', completed: true },
      ],
      questions: [],
    });

    const { analysis } = verifyEvidenceAgainstSource(parsed, SAMPLE_REQUEST);

    assert.equal(analysis.requirements[0].evidence, null);
    assert.equal(analysis.brief.overview, 'To be confirmed');
    assert.equal(analysis.brief.objectives, 'To be confirmed');
    assert.equal(analysis.brief.acceptanceCriteria, 'To be confirmed');
    assert.equal(analysis.deliverables[0].completed, false);
  });
});
