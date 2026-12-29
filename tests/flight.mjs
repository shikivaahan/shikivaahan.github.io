import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { climbClock, sampleClimb } from '../app/flight/clock.ts';

const { rows } = JSON.parse(readFileSync(new URL('../app/flight/sections.json', import.meta.url), 'utf8'));
const full = climbClock(rows, false);
const reduced = climbClock(rows, true);

test('the energy clock agrees with an independent integral of inverse climb rate', () => {
  let elapsed = 0;
  for (let i = 1; i < rows.length; i++) {
    elapsed += 500 * (1 / rows[i - 1].lines[2][0] + 1 / rows[i].lines[2][0]);
    assert.ok(Math.abs(full[i].time - elapsed) < 0.1);
  }
});

test('matching altitude and matching time select different points on the same track', () => {
  const point = sampleClimb(full, 'time', 175);
  const aligned = sampleClimb(reduced, 'altitude', point.altitude);
  assert.equal(aligned.tas, point.tas);
  assert.ok(aligned.power < point.power);
  assert.ok(aligned.time > 260 && aligned.time < 270);
  const simultaneous = sampleClimb(reduced, 'time', point.time);
  assert.ok(simultaneous.altitude < point.altitude);
  assert.ok(simultaneous.tas < point.tas);
});
