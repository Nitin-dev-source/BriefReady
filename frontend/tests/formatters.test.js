import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatBriefForCopy,
  formatChecklistForCopy,
  formatQuestionsForCopy,
} from '../src/utils/formatters.js';
import {
  ILLUSTRATIVE_BRIEF,
  ILLUSTRATIVE_DELIVERABLES,
  ILLUSTRATIVE_QUESTIONS,
} from '../src/data/illustrativeExample.js';

describe('copy formatters', () => {
  it('formats project brief and labels illustrative data honestly', () => {
    const text = formatBriefForCopy(ILLUSTRATIVE_BRIEF, true);
    assert.match(text, /Illustrative Example/);
    assert.match(text, /Project Overview:/);
    assert.match(text, /To be confirmed/);
  });

  it('formats checklist preserving checked and unchecked items', () => {
    const items = [
      { ...ILLUSTRATIVE_DELIVERABLES[0], completed: true },
      { ...ILLUSTRATIVE_DELIVERABLES[1], completed: false },
    ];
    const text = formatChecklistForCopy(items, false);
    assert.match(text, /\[x\]/);
    assert.match(text, /\[ \]/);
  });

  it('formats questions grouped by HIGH, MEDIUM, and LOW priority', () => {
    const text = formatQuestionsForCopy(ILLUSTRATIVE_QUESTIONS, false);
    assert.match(text, /HIGH PRIORITY:/);
    assert.match(text, /MEDIUM PRIORITY:/);
    assert.match(text, /LOW PRIORITY:/);
  });
});
