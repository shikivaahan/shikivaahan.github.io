import test from 'node:test';
import assert from 'node:assert/strict';
import { impact } from '../app/rarefied/impact.ts';

function near(a, b) {
  assert.ok(Math.abs(a - b) < 1e-12, `${a} vs ${b}`);
}

test('normal rebound doubles capture and grazing intercepts no mass', () => {
  assert.equal(impact(0, false).drag, 2);
  assert.equal(impact(0, true).drag, 4);
  for (const mirror of [false, true]) {
    near(impact(90, mirror).drag, 0);
    near(impact(90, mirror).transverse, 0);
  }
});

test('at 45 degrees equal drag conceals the transverse impulse', () => {
  const reflected = impact(45, true);
  const captured = impact(45, false);
  near(reflected.drag, Math.SQRT2);
  near(captured.drag, reflected.drag);
  near(reflected.transverse, Math.SQRT2);
  near(captured.transverse, 0);
});

test('reflection preserves speed and tangential momentum, with projection counted once', () => {
  for (let angle = 0; angle <= 90; angle++) {
    const { c, s, outX, outY, drag, transverse } = impact(angle, true);
    near(Math.hypot(outX, outY), 1);
    near(s * drag - c * transverse, 0);
    near(Math.hypot(drag, transverse), 4 * c ** 2);
  }
  near(impact(60, true).drag, 0.5);
});
