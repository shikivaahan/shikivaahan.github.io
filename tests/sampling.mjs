import assert from 'node:assert/strict';
import test from 'node:test';
import { experiment, firstAlarm, tilt } from '../app/sampling/strobe.ts';

function near(a, b, tolerance = 1e-10) {
  assert.ok(Math.abs(a - b) < tolerance, `${a} != ${b}`);
}

test('one sample per turn locks either sign; two cancel in full light', () => {
  near(experiment(10, 0, null).estimate, 80);
  near(experiment(10, 0.5, null).estimate, -80);
  near(experiment(5, 0, null).estimate, 0);
  near(experiment(9.5, 0, null).estimate,
    9.5 * Array.from({length: 8}, (_, k) => Math.cos(k * Math.PI / 10)).reduce((a,b) => a+b)
    + 4 * Math.cos(8 * Math.PI / 10));
});

test('the shadow excludes entry light but sunlight returns at exit', () => {
  near(experiment(10, 0, 30).estimate, 70);
  near(experiment(10, 0, 35).estimate, 80);
  near(experiment(10, 0, 32.5).exact, 10 / Math.PI);
  near(experiment(10, 0, 37.5).exact, -10 / Math.PI);
});

test('analytic missing arc agrees with independent fine midpoint integration', () => {
  for (const entry of [30, 31.5, 32.5, 37.5, 40]) {
    let sum = 0;
    for (let k = 0; k < 80000; k++) {
      const t = (k + 0.5) / 1000;
      if (t < entry || t >= entry + 5) sum += Math.cos(2 * Math.PI * t / 10) / 1000;
    }
    near(experiment(5, 0, entry).exact, sum, 6e-8);
  }
});

test('monitor can entirely miss a twelve degree excursion', () => {
  assert.equal(tilt(45), 42);
  assert.equal(firstAlarm(10), null);
  assert.equal(firstAlarm(5), 45);
  assert.equal(firstAlarm(1), 43);
});
