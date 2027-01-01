import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as palette from '../public/js/palette.js';

const css = readFileSync(new URL('../public/css/styles.css', import.meta.url), 'utf8');
const light = css.slice(css.indexOf(':root {'), css.indexOf('* { box-sizing'));
const fui = css.slice(css.indexOf(":root[data-theme='fui'] {"), css.indexOf("[data-theme='fui'] body"));

const names = (block) => new Set([...block.matchAll(/(--c-[\w-]+)\s*:/g)].map((m) => m[1]));
const used = new Set(Object.values(palette).flat().filter((value) => typeof value === 'string').map((value) => value.match(/var\((--c-[\w-]+)\)/)?.[1]));

test('every chart colour is a variable that both themes define', () => {
  const lightNames = names(light);
  const fuiNames = names(fui);
  assert.ok(used.size > 20);
  for (const name of used) {
    assert.ok(lightNames.has(name), `${name} is missing in the light theme`);
    assert.ok(fuiNames.has(name), `${name} is missing in the FUI theme`);
  }
});

test('the FUI theme uses the colours of the Agency theme', () => {
  for (const colour of ['#03070b', '#0b1b26', '#1c3f52', '#2f7896', '#7ba3b4', '#cfe9f2', '#4fd8ff', '#ffb23e', '#ff5252']) {
    assert.ok(fui.includes(colour), `${colour} is missing`);
  }
});

test('the Studio theme defines the categorical colours and the tiers', () => {
  const studio = css.slice(css.indexOf(":root[data-theme='studio'] {"), css.indexOf("[data-theme='studio'] body"));
  const defined = names(studio);
  for (let i = 0; i < 8; i++) {
    assert.ok(defined.has(`--c-entity-${i}`) && defined.has(`--c-entity-stroke-${i}`), `entity colour ${i} is missing`);
  }
  for (let i = 1; i <= 3; i++) assert.ok(defined.has(`--c-tier-${i}`) && defined.has(`--c-tier-stroke-${i}`), `tier ${i} is missing`);
});
