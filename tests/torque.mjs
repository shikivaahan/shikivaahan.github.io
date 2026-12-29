import assert from 'node:assert/strict';
import test from 'node:test';
import { panel } from '../app/torque/panel.ts';

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, a + ' vs ' + b);

test('normal incidence: directed and normal contributions both retard the craft', () => {
  const p = panel(0, 400, 0.2, 'none');
  close(p.fx, -42.1875);
  close(p.fy, 0);
  close(p.power, -316.40625);
  close(p.moment, 8.4375);
});

test('transverse force works through the air velocity and turns an offset panel', () => {
  const p = panel(45, 400, 0.2, 'parallel');
  close(p.fy, -14.0625);
  close(p.power, -5.625);
  close(p.moment, 2.8125 / Math.SQRT2);
  close(panel(-45, 400, 0.2, 'parallel').power, 5.625);
  close(panel(45, 0, 0.2, 'parallel').power, 0);
  close(panel(45, 400, 0, 'parallel').moment, 0);
});

test('common multiplier cancels both components before the moment calculation', () => {
  for (const angle of [-60, 0, 45, 60]) {
    for (const x of Object.values(panel(angle, 400, 0.2, 'factor'))) close(x, 0);
  }
});
