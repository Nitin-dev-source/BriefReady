import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  WORKSPACE_STORAGE_KEY,
  loadWorkspace,
  saveWorkspace,
  clearWorkspace,
  validateWorkspace,
} from '../src/utils/storage.js';
import { EMPTY_BRIEF } from '../src/utils/formatters.js';

function createMockLocalStorage() {
  const map = new Map();
  return {
    map,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, v),
    removeItem: (k) => map.delete(k),
  };
}

const SAMPLE_WORKSPACE = {
  requestText: 'Build a clinic website with online appointment booking.',
  isIllustrative: false,
  requirements: [
    {
      id: 'r1',
      status: 'confirmed',
      title: 'Online appointment booking',
      explanation: 'Requested directly.',
      evidence: 'online appointment booking',
    },
  ],
  contradictions: [
    {
      id: 'c1',
      statementA: 'launch tomorrow',
      statementB: 'custom EHR integration',
      explanation: 'Timeline conflicts with scope.',
    },
  ],
  brief: {
    ...EMPTY_BRIEF,
    overview: 'Edited clinic overview.',
  },
  deliverables: [
    { id: 'd1', title: 'Booking flow', detail: 'TBC', completed: true },
  ],
  questions: [
    { id: 'q1', priority: 'high', question: 'Which booking tool?', context: 'Scope' },
  ],
};

describe('workspace storage (localStorage persistence)', () => {
  let mockStorage;

  beforeEach(() => {
    mockStorage = createMockLocalStorage();
    globalThis.window = { localStorage: mockStorage };
  });

  it('saves and restores valid workspace including edited brief and checklist state', () => {
    assert.equal(saveWorkspace(SAMPLE_WORKSPACE), true);
    const loaded = loadWorkspace();
    assert.ok(loaded);
    assert.equal(loaded.requestText, SAMPLE_WORKSPACE.requestText);
    assert.equal(loaded.brief.overview, 'Edited clinic overview.');
    assert.equal(loaded.deliverables[0].completed, true);
    assert.equal(loaded.contradictions.length, 1);
    assert.equal(loaded.questions.length, 1);
  });

  it('returns null safely on corrupted JSON', () => {
    mockStorage.setItem(WORKSPACE_STORAGE_KEY, '{corrupted json');
    assert.equal(loadWorkspace(), null);
  });

  it('rejects unsupported storage schema versions safely', () => {
    mockStorage.setItem(
      WORKSPACE_STORAGE_KEY,
      JSON.stringify({ version: 99, requestText: 'old' })
    );
    assert.equal(loadWorkspace(), null);
  });

  it('sanitizes malformed array items and blank brief fields', () => {
    const result = validateWorkspace({
      version: 1,
      requestText: 'sample',
      isIllustrative: true,
      requirements: [
        { id: 'bad' },
        { id: 'ok', status: 'unclear', title: 'T', explanation: 'E', evidence: null },
      ],
      contradictions: [{ id: 'bad' }],
      brief: { overview: '   ' },
      deliverables: [{ id: 'd1', title: 'Item', completed: 1 }],
      questions: [
        { id: 'q-bad', priority: 'urgent', question: 'No' },
        { id: 'q-ok', priority: 'low', question: 'Yes' },
      ],
    });

    assert.equal(result.requirements.length, 1);
    assert.equal(result.contradictions.length, 0);
    assert.equal(result.brief.overview, 'To be confirmed');
    assert.equal(result.deliverables[0].completed, true);
    assert.equal(result.questions.length, 1);
  });

  it('removes storage key when workspace becomes empty or is cleared', () => {
    saveWorkspace(SAMPLE_WORKSPACE);
    assert.equal(mockStorage.map.has(WORKSPACE_STORAGE_KEY), true);

    saveWorkspace({
      requestText: '',
      isIllustrative: false,
      requirements: [],
      contradictions: [],
      brief: { ...EMPTY_BRIEF },
      deliverables: [],
      questions: [],
    });
    assert.equal(mockStorage.map.has(WORKSPACE_STORAGE_KEY), false);

    saveWorkspace(SAMPLE_WORKSPACE);
    assert.equal(clearWorkspace(), true);
    assert.equal(mockStorage.map.has(WORKSPACE_STORAGE_KEY), false);
  });

  it('handles storage quota errors without throwing', () => {
    mockStorage.setItem = () => {
      throw new Error('QuotaExceededError');
    };
    assert.equal(saveWorkspace(SAMPLE_WORKSPACE), false);
  });
});
