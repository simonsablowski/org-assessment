import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slug, fileName } from '../public/js/export.js';

test('slug: lower case words joined by hyphens, without accents or symbols', () => {
  assert.equal(slug('Large example organisation'), 'large-example-organisation');
  assert.equal(slug('  Müller & Söhne (Pty) Ltd. '), 'muller-sohne-pty-ltd');
  assert.equal(slug(''), '');
  assert.equal(slug(undefined), '');
});

test('file name contains the organisation and the analysis', () => {
  assert.equal(fileName('Example organisation', 'dependencies', 'png'), 'example-organisation-dependencies.png');
  assert.equal(fileName('', 'wait-time', 'svg'), 'wait-time.svg');
  assert.equal(fileName('', '', 'svg'), 'chart.svg');
});
