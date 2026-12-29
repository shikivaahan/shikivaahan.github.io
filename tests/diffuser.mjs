import { test } from 'node:test';
import assert from 'node:assert/strict';
import { passage, section } from '../app/diffuser/model.ts';

function close(a, b) { assert.ok(Math.abs(a - b) < 1e-9, `${a} differs from ${b}`); }

test('doubling the outlet at constant drive raises throughput until losses cancel recovery', () => {
  const straight = passage(1, 0, 'pressure');
  const ramp = passage(2, 0.15, 'pressure');
  close(straight.mass, 2.4);
  close(ramp.mass / straight.mass, Math.sqrt(2.5));
  close(ramp.exit, ramp.throat / 2);
  close(ramp.recovery, 360);
  close(passage(2, 0.75, 'pressure').mass, straight.mass);
  assert.ok(passage(2, 0.8, 'pressure').mass < straight.mass);
});

test('flow control changes the required pressure and conserves the energy budget', () => {
  for (const r of [1, 1.7, 2.5]) for (const k of [0, 0.15, 1]) {
    const s = passage(r, k, 'flow');
    close(s.throat, 20);
    close(s.pressure, 0.6 * s.exit ** 2 + k * 240);
    close(s.recovery + s.pressure, 240);
  }
});

test('equal-volume markers sweep equal volumes across the join and along the ramp', () => {
  for (const r of [1, 1.01, 2.5]) {
    for (const volume of [0, 0.06, 0.1, 0.12, 0.24, 0.1 * (2 + r)]) {
      const { x, height } = section(volume, r);
      close(height, 1 + Math.max(0, x - 1) * (r - 1) / 2);
      close(0.1 * (Math.min(x, 1) + Math.max(0, x - 1) * (1 + height) / 2), volume);
    }
  }
});
