import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fitLines } from '../public/js/text.js';

// Every character is 10 units wide, so a box of 100 units holds 10 characters.
const measure = (text) => text.length * 10;
const fit = (text, maxLines = 2) => fitLines(text, { maxWidth: 100, maxLines, font: '' }, measure);

test('text that fits stays on one line', () => {
  assert.deepEqual(fit('Triage'), { lines: ['Triage'], truncated: false });
});

test('text wraps at spaces and hyphens', () => {
  assert.deepEqual(fit('Finance sign-off').lines, ['Finance', 'sign-off']);
  assert.deepEqual(fit("Web/Frontend").lines, ["Web/", "Frontend"]);
  assert.deepEqual(fit("Web/Frontend team"), { lines: ["Web/", "Frontend…"], truncated: true });
});

test('a word that is too wide is broken, and the text is cut with an ellipsis after the last line', () => {
  const result = fit('Internationalisation of everything', 2);
  assert.equal(result.truncated, true);
  assert.equal(result.lines.length, 2);
  assert.ok(result.lines.every((line) => measure(line) <= 100), result.lines.join('|'));
  assert.ok(result.lines[1].endsWith('…'));
});

test('a very long name without spaces never exceeds the width', () => {
  const result = fit('A'.repeat(80), 1);
  assert.equal(result.lines.length, 1);
  assert.ok(measure(result.lines[0]) <= 100);
  assert.ok(result.lines[0].endsWith('…'));
  assert.equal(result.truncated, true);
});

test('empty text gives no lines', () => {
  assert.deepEqual(fit(''), { lines: [], truncated: false });
});
