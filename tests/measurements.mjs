import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { weights } from '../app/flight/weights.ts';
import { wake } from '../app/gauge/wake.ts';

const data = path => JSON.parse(readFileSync(path, 'utf8'));

test('three climb fit reproduces the drag polar and amplifies extrapolation errors', () => {
  const speeds = data('app/flight/sections.json').rows[10].lines[0];
  const anchors = [0, 10, 30].map(i => speeds[i]);
  const power = v => .8 * v - .000004 * v ** 3 - 7500 / v;
  for (const v of speeds) {
    const fit = weights(anchors, v).reduce((s, w, i) => s + w * power(anchors[i]), 0);
    assert.ok(Math.abs(fit - power(v)) < 1e-10);
  }
  for (const [i, expected] of [[20, 3.3], [40, 10.2]]) {
    const w = weights(anchors, speeds[i]);
    const worst = Math.max(...Array.from({length: 8}, (_, mask) =>
      w.reduce((s, c, j) => s + c * ((mask >> j) & 1 ? 2 : -2), 0)));
    assert.equal(+worst.toFixed(1), expected);
  }
});

test('rake errors also change the reference and recover the reduction limits', () => {
  const rake = data('public/gauge/curves.json');
  for (const [outer, inner, expected] of [[0,0,.01012], [-2,2,.00406], [2,-2,.01592]]) {
    const result = wake(rake, null, outer, inner);
    assert.equal(result.datum, 139.25 + outer);
    assert.equal(+result.drag.toFixed(5), expected);
  }
  for (let o = -2; o <= 2; o += .5) {
    for (let i = -2; i <= 2; i += .5) {
      const { contributions, drag } = wake(rake, null, o, i);
      assert.ok(contributions.every(c => c > -.001 && c < .003));
      if (o === i) assert.ok(Math.abs(drag - wake(rake, null).drag) < .00015);
    }
  }
  assert.equal(+wake(rake, rake.matchReport).drag.toFixed(4), .0286);
});
