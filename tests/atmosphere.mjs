import test from 'node:test';
import assert from 'node:assert/strict';
import { readings } from '../app/atmosphere/datum.ts';
import { density, lookups } from '../app/atmosphere/lookup.ts';

test('the same third request changes drag sign with the first visitor', () => {
  assert.equal(density(700), 23.6);
  assert.ok(Math.abs(density(800) - 6.95) < 1e-12);
  const low = lookups(10, false);
  const high = lookups(10, true);
  for (const run of [low, high]) {
    assert.deepEqual(run.map(r => r.hit), [false, true, true]);
    assert.equal(run[2].answer, run[0].direct);
    assert.ok(Math.abs(run[2].direct - 22.200647595224346) < 1e-12);
  }
  assert.equal((100 * low[2].error).toFixed(2), '3.36');
  assert.equal((100 * high[2].error).toFixed(2), '-3.13');
});

test('a boundary belongs to the upper cell; finer cells remove reuse', () => {
  for (const reverse of [false, true]) {
    const split = lookups(5, reverse);
    assert.deepEqual(split.map(r => r.hit), [false, false, true]);
    assert.equal(split[2].source, 707.6);
    assert.equal(split[2].error, lookups(10, true)[2].error);
    assert.ok(lookups(0.25, reverse).every(r => !r.hit && r.error === 0));
  }
});

test('equatorial radius passes the equator exactly and fails near the pole', () => {
  const equator = readings(400, 0);
  assert.ok(Math.abs(equator[2].height - 400) < 1e-9);
  assert.equal(equator[2].ratio, 1);
  assert.equal(equator[1].height.toFixed(3), '421.371');
  assert.equal(equator[1].ratio.toFixed(4), '0.6831');
  const north = readings(400, 89.9);
  assert.ok(Math.abs(north[2].height - 378.6153799098847) < 1e-9);
  assert.equal(north[2].ratio.toFixed(4), '1.4631');
  assert.ok(north[1].height < 400 && north[1].ratio > 1);
});

test('the drag ratio cannot be reused across heights or latitudes', () => {
  assert.equal(readings(400, 45)[2].ratio.toFixed(4), '1.2121');
  assert.equal(readings(200, 89.9)[2].ratio.toFixed(3), '2.031');
  assert.equal(readings(600, 89.9)[2].ratio.toFixed(3), '1.366');
});
