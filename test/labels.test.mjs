import { test } from 'node:test';
import assert from 'node:assert/strict';
import { overlapArea, placeLabels } from '../public/js/labels.js';

const rect = (x, y, w = 10, h = 10) => ({ x, y, w, h });

test('overlap area of rectangles', () => {
  assert.equal(overlapArea(rect(0, 0), rect(5, 0)), 50);
  assert.equal(overlapArea(rect(0, 0), rect(10, 0)), 0);
  assert.equal(overlapArea(rect(0, 0), rect(30, 30)), 0);
});

test('a label keeps its first candidate when it is free', () => {
  assert.deepEqual(placeLabels([[rect(0, 0), rect(50, 0)]]), [rect(0, 0)]);
});

test('a label moves to the next candidate when the first is taken', () => {
  const [first, second] = placeLabels([[rect(0, 0)], [rect(2, 0), rect(30, 0)]]);
  assert.deepEqual(first, rect(0, 0));
  assert.deepEqual(second, rect(30, 0));
});

test('labels avoid obstacles', () => {
  const [placed] = placeLabels([[rect(0, 0), rect(40, 0)]], [rect(0, 0, 20, 20)]);
  assert.deepEqual(placed, rect(40, 0));
});

test('when nothing is free the candidate with the least overlap is used', () => {
  const [placed] = placeLabels([[rect(0, 0), rect(8, 0)]], [rect(0, 0)]);
  assert.deepEqual(placed, rect(8, 0));
});
