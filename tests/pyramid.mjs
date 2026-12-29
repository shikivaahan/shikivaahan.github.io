import test from 'node:test';
import assert from 'node:assert/strict';
import { chord } from '../app/pyramid/slice.ts';

const vertices = [[-1, 1, 0], [1, 1, 0], [-1, -1, 0], [1, -1, 0], [0, 0, 1]];

test('each derivative column agrees with the two triangular faces, including near the tip', () => {
  for (let i = 0; i < 5; i++) {
    const unit = vertices.map((_, j) => Number(i === j));
    for (const z of [0, 0.5, 0.875, 1 - 2 ** -16]) {
      for (const v of [-1, -0.5, 0, 0.25, 1]) {
        const { left, right, slope } = chord(unit, v, z);
        assert.equal(slope, (right - left) / (2 * (1 - z)));
      }
    }
  }
});

test('both tables reproduce affine fields and the sides land at the physical coordinates', () => {
  const field = (x, y, z) => 3 + 2 * x - 4 * y + 5 * z;
  const values = vertices.map(p => field(...p));
  for (const v of [-1, -0.25, 0.5, 1]) {
    const { left, right, slope, frozen } = chord(values, v, 0.75);
    assert.equal(left, field(-0.25, v / 4, 0.75));
    assert.equal(right, field(0.25, v / 4, 0.75));
    assert.equal(slope, 2);
    assert.equal(frozen, 2);
  }
});

test('the alternating field reverses slope while the frozen row remains blind', () => {
  const values = [1, -1, -1, 1, 0];
  for (const v of [-1, -0.5, 0, 0.5, 1]) {
    const { left, right, slope, frozen } = chord(values, v, 0.5);
    assert.ok(left === v / 2 && right === -v / 2);
    assert.ok(slope === -v);
    assert.equal(frozen, 0);
  }
});
