import test from 'node:test';
import assert from 'node:assert/strict';
import { balance } from '../app/wind/budget.ts';

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} vs ${expected}`);
}

test('one hour supplies 2700 J to 120 kg above each square metre', () => {
  for (const fixed of ['speed', 'force']) {
    const air = balance(5, 0.005, 100, fixed);
    near(air.power, 0.75);
    near(air.hourly * 120 * 1005, 2700);
  }
});

test('quartering drag cuts fixed-speed power but doubles fixed-force power', () => {
  const a = balance(10, 0.00125, 150, 'speed');
  const b = balance(10, 0.00125, 150, 'force');
  near(a.power, 1.5);
  near(b.stress, 0.6);
  near(b.wind, 20);
  near(b.power, 12);
});

test('doubling depth shares the same energy twice as widely', () => {
  const shallow = balance(7, 0.009, 50, 'force');
  const deep = balance(7, 0.009, 100, 'force');
  near(deep.power, shallow.power);
  near(deep.hourly, shallow.hourly / 2);
});
