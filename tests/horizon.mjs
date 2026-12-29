import test from 'node:test';
import assert from 'node:assert/strict';
import { comparisons, horizons, separation } from '../app/horizon/audit.ts';
import { history } from '../app/horizon/history.ts';

function near(x, target) {
  assert.ok(Math.abs(x - target) < 1e-5 * target, `${x} differs from ${target}`);
}

test('fixed grids reproduce the independent convergence table, not independent adaptive steps', () => {
  const { coarse, fine, original, moved } = comparisons(1);
  near(coarse.position, 1.67897e-9);
  near(coarse.angle, 1.60252e-10);
  near(fine.position, 1.61447e-7);
  near(fine.angle, 3.15311e-8);
  const one = comparisons(0).coarse;
  near(one.position, 2.28127e-9);
  near(one.angle, 2.96182e-10);
  for (const pair of [original, moved]) {
    assert.equal(pair.position.toFixed(2), '8.44');
    assert.equal(pair.angle.toFixed(2), '1.49');
  }
});

test('quaternion sign does not change the physical orientation', () => {
  const zero = [0, 0, 0, 1, 0, 0, 0];
  assert.equal(separation(zero, [0, 0, 0, -1, 0, 0, 0]).angle, 0);
  near(separation(zero, [0, 0, 0, 0, 1, 0, 0]).angle, Math.PI);
  near(separation(zero, [0, 0, 0, -1, 1e-11, 0, 0]).angle, 2e-11);
});

test('nominal allowances support different horizons; the doubled spread is not clipped', () => {
  for (const id of ['box', 'sail', 'stress']) {
    const rows = horizons(id);
    assert.equal(rows.filter(r => r.position <= 0.1).at(-1).hours, id === 'stress' ? 3 : 6);
    assert.equal(rows.filter(r => r.degrees <= 0.01).at(-1).hours, id === 'stress' ? 1 : 6);
  }
  assert.ok(horizons('stress').at(-1).degrees > 180);
});

test('ten-minute samples keep both measured comparisons on their own clocks', () => {
  assert.deepEqual(history.flatMap((r, i) => r.refinement ? [i * 600] : []), [1800, 3600, 7200, 10800, 21600]);
  near(history[6].refinement.position, 8.08870e-6);
  near(history[18].refinement.angle, 4.04661e-5);
  near(history[36].refinement.position, 0.274943);
  near(history[36].refinement.angle, 0.0622925);
  near(history[36].position, 0.161943);
  near(history[36].angle, 0.0197638);
  assert.ok(history[35].angle > history[36].angle);
  assert.ok(history[35].position < history[36].position);
});
