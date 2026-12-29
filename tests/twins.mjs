import assert from 'node:assert/strict';
import test from 'node:test';
import { compile, east, translate } from '../app/twins/model.ts';

test('agreement on the first walk conceals a vertical dependency', () => {
  const walk = [1, 4, 4, 6];
  const run = compile(1);
  assert.equal(run(...walk), 3);
  const moved = translate(walk, 2);
  assert.equal(east(moved), 3);
  assert.equal(run(...moved), 5);
});

test('all four compiled paths on independent coordinate pulses', () => {
  const pulses = [[1,0,0,0], [0,1,0,0], [0,0,1,0], [0,0,0,1]];
  const signatures = [0,1,2,3].map(slot => {
    const run = compile(slot);
    return pulses.map(p => run(...p));
  });
  assert.deepEqual(signatures, [[0,0,0,0], [-1,1,0,0], [-1,0,1,0], [-1,0,0,1]]);
  assert.deepEqual(pulses.map(east), signatures[2]);
});

test('correct slot still requires a range assumption for ordinary subtraction', () => {
  const walk = [-2147483648, 0, 1, 0];
  assert.equal(east(walk), 2147483649);
  assert.equal(compile(2)(...walk), -2147483647);
});
