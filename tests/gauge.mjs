import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { surface } from '../app/gauge/surface.ts';

const data = JSON.parse(readFileSync('public/gauge/curves.json', 'utf8'));

test('folding pairs only equal heights and cancels the shared widest tap', () => {
  const { pieces, force } = surface(data, data.measured, true);
  for (const { ends: [a, b, c, d], width } of pieces) {
    assert.equal(Math.abs(a.y), Math.abs(c.y));
    assert.equal(Math.abs(b.y), Math.abs(d.y));
    assert.ok(width > 0);
  }
  assert.equal(+force.toFixed(5), 0.01601);
  assert.ok(pieces[0].force > 0 && pieces.at(-2).force < 0);
  const shifted = data.measured.map((cp, i) => data.hole[i] === 8 ? cp + 1 : cp);
  assert.equal(surface(data, shifted, true).force, force);
});

test('contour closure cancels uniform pressure and the horizontal panel adds no drag', () => {
  const { pieces, force } = surface(data, data.measured, false);
  assert.equal(+force.toFixed(5), 0.01912);
  const flat = pieces.find(p => p.ends[0].hole === 7);
  assert.equal(flat.ends[1].hole, 9);
  assert.equal(Math.abs(flat.force), 0);
  assert.ok(Math.abs(surface(data, data.measured.map(cp => cp + 1), false).force - force) < 1e-14);
  assert.ok(surface(data, data.ideal, false).force > 0);
  assert.ok(surface(data, data.ideal, true).force < 0);
});
