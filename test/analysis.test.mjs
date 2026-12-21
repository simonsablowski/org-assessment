import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { analyseWaitTime } from '../public/js/analysis/waitTime.js';
import { analyseDependencies } from '../public/js/analysis/dependencies.js';
import { analyseStakeholders } from '../public/js/analysis/stakeholders.js';

const data = JSON.parse(await readFile(new URL('../public/data/sample.json', import.meta.url), 'utf8'));

test('wait time: lead time, flow efficiency and wait types', () => {
  const result = analyseWaitTime(data.waitTime);
  assert.equal(result.waiting, 38);
  assert.equal(result.working, 6);
  assert.equal(result.leadTime, 44);
  assert.equal(Math.round(result.flowEfficiency * 100), 14);
  assert.deepEqual(result.waitByType, { cadence: 21, decision: 14, queue: 3 });
});

test('wait time: a wait without a category is uncategorised', () => {
  const result = analyseWaitTime({ steps: [{ name: 'A', working: 1, waiting: 2 }] });
  assert.deepEqual(result.waitByType, { uncategorised: 2 });
});

test('wait time: segments are contiguous and cover the lead time', () => {
  const { segments, leadTime } = analyseWaitTime(data.waitTime);
  let day = 0;
  for (const segment of segments) {
    assert.equal(segment.start, day);
    day += segment.length;
  }
  assert.equal(day, leadTime);
});

test('dependencies: total coordination cost', () => {
  const result = analyseDependencies(data.dependencies);
  assert.equal(result.totalCost, 38);
  assert.equal(result.byType.technical, 14);
  assert.equal(result.teams[0].id, 'web');
});

test('dependencies: unknown team is rejected', () => {
  assert.throws(
    () => analyseDependencies({ teams: [{ id: 'a', name: 'A' }], links: [{ from: 'a', to: 'b', frequency: 1, risk: 1 }] }),
    /unknown team/,
  );
});

test('stakeholders: tiers follow the score thresholds', () => {
  const result = analyseStakeholders(data.stakeholders);
  const tierOf = Object.fromEntries(result.people.map((p) => [p.id, p.tier]));
  assert.deepEqual(tierOf, { A: 1, B: 1, C: 1, D: 2, E: 3, F: 2 });
  assert.equal(result.people[0].id, 'A');
});
