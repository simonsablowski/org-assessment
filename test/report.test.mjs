import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ANALYSIS_TEXTS, OVERALL_QUESTIONS, SCALES } from '../public/js/report-texts.js';

// The report prints texts of the facilitation guide, so that what clients are asked and what the report says stay consistent.
const guide = readFileSync(new URL('../docs/facilitation-guide.md', import.meta.url), 'utf8').replace(/\*\*/g, '');

test('every text of the report appears word for word in the facilitation guide', () => {
  const texts = [
    ...Object.values(ANALYSIS_TEXTS).flatMap((t) => [t.purpose, ...t.questions]),
    ...OVERALL_QUESTIONS,
    ...Object.values(SCALES).flatMap((rows) => rows.map(([, meaning]) => meaning)),
  ];
  for (const text of texts) assert.ok(guide.includes(text), `Not found in the guide: ${text}`);
});

test('the report has a text for every analysis', () => {
  assert.deepEqual(Object.keys(ANALYSIS_TEXTS).sort(), ['cadences', 'decisions', 'dependencies', 'skills', 'stakeholders', 'wait-time']);
});
