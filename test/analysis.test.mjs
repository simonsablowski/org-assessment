import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { analyseWaitTime } from '../public/js/analysis/waitTime.js';
import { analyseDependencies } from '../public/js/analysis/dependencies.js';
import { analyseStakeholders } from '../public/js/analysis/stakeholders.js';

const load = async (file) => JSON.parse(await readFile(new URL(`./fixtures/example/${file}`, import.meta.url), 'utf8'));
const waitTime = await load('wait-time.json');
const teamDependencies = await load('team-dependencies.json');
const stakeholderMap = await load('stakeholder-map.json');

test('wait time: lead time, flow efficiency and wait types', () => {
  const result = analyseWaitTime(waitTime);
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

test('wait time: every wait type has a name and a hint', () => {
  for (const type of Object.values(waitTime.waitTypes)) {
    assert.equal(typeof type.name, 'string');
    assert.equal(typeof type.hint, 'string');
  }
});

test('wait time: segments are contiguous and cover the lead time', () => {
  const { segments, leadTime } = analyseWaitTime(waitTime);
  let day = 0;
  for (const segment of segments) {
    assert.equal(segment.start, day);
    day += segment.length;
  }
  assert.equal(day, leadTime);
});

test('dependencies: total coordination cost', () => {
  const result = analyseDependencies(teamDependencies);
  assert.equal(result.totalCost, 38);
  assert.equal(result.byType.technical, 14);
  assert.equal(result.teams[0].id, 'web');
});

test('dependencies: unknown team is rejected', () => {
  assert.throws(
    () => analyseDependencies({ teams: [{ id: 'a', name: 'A' }], dependencies: [{ team: 'a', dependsOn: 'b', frequency: 1, risk: 1 }] }),
    /unknown team/,
  );
});

test('stakeholders: tiers follow the score thresholds', () => {
  const result = analyseStakeholders(stakeholderMap);
  const tierOf = Object.fromEntries(result.stakeholders.map((s) => [s.id, s.tier]));
  assert.deepEqual(tierOf, { A: 1, B: 1, C: 1, D: 2, E: 3, F: 2 });
  assert.equal(result.stakeholders[0].id, 'A');
});

test('dependency matrix: cells sum the costs, totals match and two-way dependencies are marked', async () => {
  const { analyseDependencies, buildMatrix } = await import('../public/js/analysis/dependencies.js');
  const model = await load('team-dependencies.json');
  const result = analyseDependencies(model);
  const matrix = buildMatrix(result);

  assert.equal(matrix.teams.length, model.teams.length);
  assert.equal(matrix.rowTotals.reduce((a, b) => a + b, 0), result.totalCost);
  assert.equal(matrix.columnTotals.reduce((a, b) => a + b, 0), result.totalCost);
  // teams are ordered by total cost, like the table
  assert.deepEqual(matrix.teams.map((t) => t.id), result.teams.map((t) => t.id));

  const index = new Map(matrix.teams.map((t, i) => [t.id, i]));
  for (const d of result.dependencies) {
    const cell = matrix.cells[index.get(d.team)][index.get(d.dependsOn)];
    assert.ok(cell && cell.items.includes(d));
  }
  const mutualCells = matrix.cells.flat().filter((c) => c?.mutual);
  assert.equal(mutualCells.length % 2, 0);
  assert.equal(matrix.mutualPairs, mutualCells.length / 2);
  assert.equal(matrix.maxCost, Math.max(...matrix.cells.flat().map((c) => c?.cost ?? 0)));
});

test('dependency matrix: two teams that depend on each other are mutual, a one-way dependency is not', async () => {
  const { analyseDependencies, buildMatrix } = await import('../public/js/analysis/dependencies.js');
  const teams = ['a', 'b', 'c'].map((id) => ({ id, name: id.toUpperCase() }));
  const dependency = (team, dependsOn, frequency, risk) => ({ team, dependsOn, type: 'technical', frequency, risk });
  const matrix = buildMatrix(analyseDependencies({ teams, dependencies: [dependency('a', 'b', 2, 3), dependency('b', 'a', 1, 1), dependency('a', 'b', 1, 2), dependency('a', 'c', 1, 1)] }));
  const at = (from, to) => matrix.cells[matrix.teams.findIndex((t) => t.id === from)][matrix.teams.findIndex((t) => t.id === to)];
  assert.equal(at('a', 'b').cost, 8);
  assert.equal(at('a', 'b').items.length, 2);
  assert.equal(at('a', 'b').mutual, true);
  assert.equal(at('b', 'a').mutual, true);
  assert.equal(at('a', 'c').mutual, false);
  assert.equal(at('c', 'a'), null);
  assert.equal(matrix.mutualPairs, 1);
});
