import test from 'node:test';
import assert from 'node:assert/strict';
import { lunar, position, regime } from '../app/moon/motion.ts';

function near(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} vs ${expected}`);
}

test('a quarter year separates fixed and rotating axes by a right angle', () => {
  const p = position(.25, .25, 8);
  near(p.x, -.25);
  near(p.y, 1);
  near(p.dx, -1);
  near(p.dy, 0);
  near(p.radial, 0);
  near(p.transverse, 1);
});

test('velocity readout agrees with differencing the solar trace', () => {
  const h = 1e-6;
  for (const t of [0, .035, .125, .49, .9]) {
    const p = position(t, .2, 9.5);
    const a = position(t - h, .2, 9.5), b = position(t + h, .2, 9.5);
    near(((b.y - a.y) * p.px - (b.x - a.x) * p.py) / (4 * Math.PI * h), p.forward, 1e-8);
  }
});

test('the inner pass changes direction through a stationary cusp', () => {
  for (const [r, kind] of [[.124, 'No reversal'], [.125, 'Cusp'], [.126, 'Backward loop']]) {
    assert.equal(regime(r, 8), kind);
    const p = position(1 / 7, r, 8);
    near(p.forward, 1 - 8 * r);
    near(p.transverse, 0);
    const after = position(1e-6, r, 8);
    near((after.x - (1 - r)) / 1e-6, 0, .001);
    near(after.y / 1e-6, 2 * Math.PI * (1 - 8 * r), 1e-8);
  }
});

test('an enlarged trace crosses itself at two distinct times on either side of alignment', () => {
  // For n = 5, sin(5a) / sin(a) = 16 cos^4(a) - 12 cos^2(a) + 1.
  const dt = Math.acos(Math.sqrt((12 + Math.sqrt(336)) / 32)) / (2 * Math.PI);
  const a = position(.5 - dt, .25, 5), b = position(.5 + dt, .25, 5);
  near(a.x, b.x);
  near(a.y, b.y);
  assert.ok(Math.abs(a.py - b.py) > .1);
});

test('Earth–Moon scales give a 29.1-fold drawing threshold and 12.37 relative turns', () => {
  const { radius, turns } = lunar;
  near(1 / (radius * turns), 29.11, .01);
  near(turns - 1, 12.37, .005);
  assert.equal(regime(radius, turns), 'No reversal');
  assert.equal(regime(radius * 30, turns), 'Backward loop');
  assert.equal(regime(1 / turns, turns), 'Cusp');
});
