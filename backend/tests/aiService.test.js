import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { env } from '../src/config/env.js';
import { generateStructuredBrief } from '../src/services/aiService.js';

const MOCK_KEY = 'mock-test-key-never-sent';
const SAMPLE_REQUEST =
  'We need a responsive website for a small bakery with a menu page and online ordering.';

describe('aiService (Offline Mocked Error & Parsing Tests)', () => {
  let originalFetch;
  let originalEnv;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
    originalEnv = {
      aiProvider: env.aiProvider,
      aiApiKey: env.aiApiKey,
      aiModel: env.aiModel,
      aiBaseUrl: env.aiBaseUrl,
      aiTimeoutMs: env.aiTimeoutMs,
    };
    env.aiProvider = 'gemini';
    env.aiApiKey = MOCK_KEY;
    env.aiModel = 'gemini-3.8-flash';
    env.aiBaseUrl = '';
    env.aiTimeoutMs = 5000;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    Object.assign(env, originalEnv);
  });

  it('parses and validates a valid Gemini structured response', async () => {
    const validPayload = {
      requirements: [
        {
          id: 'r1',
          status: 'confirmed',
          title: 'Bakery website with menu page',
          explanation: 'Explicitly requested.',
          evidence: 'website for a small bakery with a menu page',
        },
        {
          id: 'r2',
          status: 'missing',
          title: 'Budget',
          explanation: 'Not specified.',
          evidence: null,
        },
      ],
      contradictions: [],
      brief: {
        overview: 'Responsive bakery website.',
        objectives: 'Display menu and enable online ordering.',
        scopeAndDeliverables: 'Menu page and ordering flow.',
        functionalRequirements: 'Online ordering.',
        constraintsAndDeadlines: 'To be confirmed',
        dependencies: 'To be confirmed',
        acceptanceCriteria: 'To be confirmed',
        unresolvedDecisions: 'Budget and payment method.',
      },
      deliverables: [
        { id: 'd1', title: 'Menu page', detail: 'Responsive menu', completed: true },
      ],
      questions: [
        { id: 'q1', priority: 'high', question: 'What is your budget?', context: 'Scope' },
      ],
    };

    globalThis.fetch = async () => ({
      ok: true,
      status: 200,
      json: async () => ({ output_text: JSON.stringify(validPayload) }),
    });

    const result = await generateStructuredBrief(SAMPLE_REQUEST);
    assert.equal(result.originalRequest, SAMPLE_REQUEST);
    assert.equal(result.requirements.length, 2);
    assert.equal(result.requirements[0].status, 'confirmed');
    assert.equal(result.deliverables[0].completed, false);
    assert.equal(result.meta.provider, 'gemini');
    assert.equal(result.meta.model, 'gemini-3.8-flash');
    assert.equal(result.meta.evidenceVerifiedCount, 1);
    assert.equal(result.meta.downgradedCount, 0);
  });

  it('returns 503 with user-friendly message on Gemini HTTP 503 (no retry)', async () => {
    let calls = 0;
    globalThis.fetch = async () => {
      calls += 1;
      return {
        ok: false,
        status: 503,
        text: async () => JSON.stringify({ error: { code: 'service_unavailable' } }),
      };
    };

    await assert.rejects(
      () => generateStructuredBrief(SAMPLE_REQUEST),
      (err) => {
        assert.equal(err.statusCode, 503);
        assert.equal(
          err.message,
          'The AI model is temporarily experiencing high demand. Please try again in a moment.'
        );
        assert.equal(err.message.includes(MOCK_KEY), false);
        return true;
      }
    );
    assert.equal(calls, 1);
  });

  it('returns 429 with user-friendly message on Gemini HTTP 429 (no retry)', async () => {
    let calls = 0;
    globalThis.fetch = async () => {
      calls += 1;
      return {
        ok: false,
        status: 429,
        text: async () => JSON.stringify({ error: { code: 'resource_exhausted' } }),
      };
    };

    await assert.rejects(
      () => generateStructuredBrief(SAMPLE_REQUEST),
      (err) => {
        assert.equal(err.statusCode, 429);
        assert.equal(
          err.message,
          'The AI model is temporarily experiencing high demand. Please try again in a moment.'
        );
        return true;
      }
    );
    assert.equal(calls, 1);
  });

  it('maps Gemini HTTP 400 to 502 without leaking API key', async () => {
    globalThis.fetch = async () => ({
      ok: false,
      status: 400,
      text: async () => 'Bad request',
    });

    await assert.rejects(
      () => generateStructuredBrief(SAMPLE_REQUEST),
      (err) => {
        assert.equal(err.statusCode, 502);
        assert.equal(err.message.includes(MOCK_KEY), false);
        return true;
      }
    );
  });

  it('maps fetch network TypeError to 503 with user-friendly message and no secrets', async () => {
    globalThis.fetch = async () => {
      throw new TypeError('fetch failed');
    };

    await assert.rejects(
      () => generateStructuredBrief(SAMPLE_REQUEST),
      (err) => {
        assert.equal(err.statusCode, 503);
        assert.equal(
          err.message,
          'Unable to reach the AI service right now. Please check your connection and try again.'
        );
        assert.equal(err.message.includes(MOCK_KEY), false);
        assert.equal(err.message.includes('fetch failed'), false);
        return true;
      }
    );
  });

  it('does not misclassify unrelated post-fetch TypeError as a network error', async () => {
    globalThis.fetch = async () => ({
      ok: true,
      status: 200,
      json: async () => {
        throw new TypeError('Cannot read properties of undefined');
      },
    });

    await assert.rejects(
      () => generateStructuredBrief(SAMPLE_REQUEST),
      (err) => {
        assert.equal(err.name, 'TypeError');
        assert.equal(err.statusCode, undefined);
        return true;
      }
    );
  });

  it('returns 504 on AbortError timeout', async () => {
    globalThis.fetch = async () => {
      const abortErr = new Error('The operation was aborted.');
      abortErr.name = 'AbortError';
      throw abortErr;
    };

    await assert.rejects(
      () => generateStructuredBrief(SAMPLE_REQUEST),
      (err) => {
        assert.equal(err.statusCode, 504);
        assert.match(err.message, /timed out/i);
        return true;
      }
    );
  });

  it('rejects malformed non-JSON AI output with 502', async () => {
    globalThis.fetch = async () => ({
      ok: true,
      status: 200,
      json: async () => ({ output_text: 'not valid json {{{' }),
    });

    await assert.rejects(
      () => generateStructuredBrief(SAMPLE_REQUEST),
      (err) => {
        assert.equal(err.statusCode, 502);
        assert.match(err.message, /not valid JSON/i);
        return true;
      }
    );
  });

  it('rejects AI JSON that fails Zod schema validation with 502', async () => {
    globalThis.fetch = async () => ({
      ok: true,
      status: 200,
      json: async () => ({ output_text: JSON.stringify({ requirements: [] }) }),
    });

    await assert.rejects(
      () => generateStructuredBrief(SAMPLE_REQUEST),
      (err) => {
        assert.equal(err.statusCode, 502);
        assert.match(err.message, /schema validation/i);
        return true;
      }
    );
  });

  it('returns 503 when AI_API_KEY is missing', async () => {
    env.aiApiKey = '';

    await assert.rejects(
      () => generateStructuredBrief(SAMPLE_REQUEST),
      (err) => {
        assert.equal(err.statusCode, 503);
        assert.match(err.message, /not configured/i);
        return true;
      }
    );
  });

  it('handles OpenAI HTTP 503 and 429 consistently with Gemini', async () => {
    env.aiProvider = 'openai';
    env.aiModel = 'gpt-4o-mini';

    for (const status of [503, 429]) {
      globalThis.fetch = async () => ({
        ok: false,
        status,
        text: async () => JSON.stringify({ error: { message: 'busy' } }),
      });

      await assert.rejects(
        () => generateStructuredBrief(SAMPLE_REQUEST),
        (err) => {
          assert.equal(err.statusCode, status);
          assert.equal(
            err.message,
            'The AI model is temporarily experiencing high demand. Please try again in a moment.'
          );
          assert.equal(err.message.includes(MOCK_KEY), false);
          return true;
        }
      );
    }
  });

  it('maps OpenAI fetch TypeError to 503 and AbortError to 504', async () => {
    env.aiProvider = 'openai';
    env.aiModel = 'gpt-4o-mini';

    globalThis.fetch = async () => {
      throw new TypeError('fetch failed');
    };
    await assert.rejects(
      () => generateStructuredBrief(SAMPLE_REQUEST),
      (err) => {
        assert.equal(err.statusCode, 503);
        assert.equal(
          err.message,
          'Unable to reach the AI service right now. Please check your connection and try again.'
        );
        return true;
      }
    );

    globalThis.fetch = async () => {
      const abortErr = new Error('The operation was aborted.');
      abortErr.name = 'AbortError';
      throw abortErr;
    };
    await assert.rejects(
      () => generateStructuredBrief(SAMPLE_REQUEST),
      (err) => {
        assert.equal(err.statusCode, 504);
        assert.match(err.message, /timed out/i);
        return true;
      }
    );
  });
});
