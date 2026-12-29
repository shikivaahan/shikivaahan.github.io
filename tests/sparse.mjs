import assert from 'node:assert/strict';
import test from 'node:test';
import { permitted, streets } from '../app/sparse/streets.ts';

test('immediate adjacency and strict order have different counterexamples', () => {
  for (const immediate of [true, false]) {
    const pairs = [];
    for (let a = 1; a <= 3; a++) for (let d = 1; d <= 3; d++) {
      if (permitted(a, d, immediate)) pairs.push([a,d]);
    }
    assert.deepEqual(pairs, immediate ? [[1,2], [2,3]] : [[1,2], [1,3], [2,3]]);
    const valid = streets(immediate).filter(s => s.accepted).map(s => s.occupants.join('/'));
    assert.deepEqual(valid, immediate ? ['Arnold/Doctor/Nurse'] : ['Arnold/Doctor/Nurse', 'Arnold/Nurse/Doctor']);
  }
});
