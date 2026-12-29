import test from 'node:test';
import assert from 'node:assert/strict';
import { encounter, snapshot, speed } from '../app/echo/motion.ts';

test('the maximum lead, not contact, occurs at the sonic crossing', () => {
  const peak = snapshot(2, 0, 85);
  assert.equal(peak.source, 850);
  assert.equal(peak.radius, 680);
  assert.equal(peak.earned, 170);
  assert.equal(encounter(0, 85), 4);
  assert.equal(snapshot(4, 0, 85).source, 1360);
  assert.equal(speed(4, 85), 170);
});

test('no interception in six seconds is distinct from one exactly at the boundary', () => {
  assert.equal(encounter(0, 20), null);
  assert.equal(snapshot(6, 0, 20).source, 2050);
  assert.equal(encounter(0, 21.25), 6);
});

test('a later pulse starts farther along the path and arrives earlier', () => {
  assert.equal(snapshot(0.5, 1, 85).earned, 0);
  const later = snapshot(3, 1, 85);
  assert.equal(later.origin, 467.5);
  assert.equal(later.radius, 680);
  assert.equal(encounter(1, 85), 3);
  assert.equal(later.source, 1147.5);
});

test('area balance and the geometric intersection agree across the controls', () => {
  for (const tau of [0, 0.5, 1, 1.5]) {
    for (let b = 20; b <= 85; b += 5) {
      const hit = encounter(tau, b);
      for (const t of [tau, 1.75, 2, 2.1, hit ?? 6, 6]) {
        const s = snapshot(t, tau, b);
        const gap = s.source - s.origin - s.radius;
        assert.ok(Math.abs(gap - (s.earned - s.lost)) < 1e-9);
        if (t === hit) assert.ok(Math.abs(gap) < 1e-9);
        if (t === 6 && hit === null) assert.ok(gap > 0);
      }
    }
  }
});
