import test from 'node:test';
import assert from 'node:assert/strict';
import { optimum, split } from '../app/burn/transfer.ts';

// Equal specific energies and equal angular momenta at the two apses.
const h = Math.sqrt(2 * 398600 / (1 / 7000 + 1 / 42164));
const start = Math.sqrt(398600 / 7000);
const finish = Math.sqrt(398600 / 42164);
function vectors(angle) {
  const tilt = (30 - angle) * Math.PI / 180;
  const c = Math.cos(tilt), s = Math.sin(tilt);
  const departure = Math.hypot(h / 7000 * c - start * Math.sqrt(3) / 2, h / 7000 * s - start / 2);
  const arrival = Math.hypot(h / 42164 * c - finish, h / 42164 * s);
  return { departure, arrival, sum: departure + arrival };
}

test('each burn joins the correct velocity tips, including both unsplit turns', () => {
  for (const angle of [0, 1, optimum, 15, 30]) {
    const { first, second } = split(angle);
    const { departure, arrival } = vectors(angle);
    assert.ok(Math.abs(first - departure) < 1e-12);
    assert.ok(Math.abs(second - arrival) < 1e-12);
  }
});

test('direct search across all splits agrees with the marginal-cost balance', () => {
  let best = Infinity, angle;
  for (let i = 0; i <= 30000; i++) {
    const { sum } = vectors(i / 1000);
    if (sum < best) {
      best = sum;
      angle = i / 1000;
    }
  }
  assert.ok(Math.abs(optimum - angle) <= 0.0005);
  const total = split(optimum).total;
  assert.ok(Math.abs(total - best) < 2e-9);
  assert.equal(total.toFixed(5), '4.15467');
  assert.equal(((split(0).total - total) * 1000).toFixed(2), '28.17');
});
