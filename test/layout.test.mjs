import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arrange, countCrossings, layoutTeams } from '../public/js/layout.js';

const dep = (team, dependsOn, frequency = 1, risk = 1) => ({ team, dependsOn, frequency, risk });

test('a ring of teams is placed without crossings, whatever the input order', () => {
  const names = ['A', 'C', 'E', 'B', 'D', 'F'];
  const ring = [dep('A', 'B'), dep('B', 'C'), dep('C', 'D'), dep('D', 'E'), dep('E', 'F'), dep('F', 'A')];
  assert.equal(arrange(names, ring).crossings, 0);
});

test('the example organisation is placed without crossings', () => {
  const names = ['Web/Frontend', 'Auth & Permissions', 'Billing', 'Data & Reporting', 'Notifications'];
  const deps = [
    dep('Web/Frontend', 'Auth & Permissions', 3, 2), dep('Web/Frontend', 'Billing', 2, 2), dep('Web/Frontend', 'Data & Reporting', 1, 2),
    dep('Billing', 'Auth & Permissions', 2, 2), dep('Data & Reporting', 'Billing', 1, 3), dep('Notifications', 'Data & Reporting', 2, 1),
  ];
  assert.equal(arrange(names, deps).crossings, 0);
});

test('a complete graph of five teams has the minimum of five crossings', () => {
  const names = ['A', 'B', 'C', 'D', 'E'];
  const deps = [];
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) deps.push(dep(names[i], names[j]));
  assert.equal(arrange(names, deps).crossings, 5);
});

test('crossings are counted for alternating chord ends only', () => {
  // slots: team 0..3 in order; chords 0-2 and 1-3 cross, 0-1 and 2-3 do not
  assert.equal(countCrossings([0, 1, 2, 3], [{ a: 0, b: 2 }, { a: 1, b: 3 }]), 1);
  assert.equal(countCrossings([0, 1, 2, 3], [{ a: 0, b: 1 }, { a: 2, b: 3 }]), 0);
});

test('more teams than the exact limit still give a valid and stable layout', () => {
  const names = Array.from({ length: 12 }, (_, i) => `T${i}`);
  const deps = names.map((name, i) => dep(name, names[(i + 1) % 12]));
  const first = layoutTeams(names, deps);
  assert.deepEqual(layoutTeams(names, deps), first);
  assert.equal(new Set(first.map((p) => `${p.x}|${p.y}`)).size, 12);
  assert.equal(arrange(names, deps).crossings, 0);
});

test('one, two and unconnected teams get positions inside the diagram', () => {
  for (const names of [['A'], ['A', 'B'], ['A', 'B', 'C']]) {
    for (const p of layoutTeams(names, [])) assert.ok(p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100);
  }
});
