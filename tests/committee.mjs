import test from 'node:test';
import assert from 'node:assert/strict';
import { examples } from '../app/committee/model.ts';

test('the displayed trios cover exactly the ways to mark each roster', () => {
  for (const { groups, markings } of examples) {
    const seats = groups.flat();
    const possible = [];
    for (let i = 0; i < seats.length; i++) {
      for (let j = i + 1; j < seats.length; j++) {
        for (let k = j + 1; k < seats.length; k++) {
          const trio = [seats[i], seats[j], seats[k]];
          if (trio.map(name => name[0]).join('') === 'ABC') possible.push(trio);
        }
      }
    }
    assert.deepEqual(markings, possible);
  }
});

test('all eight-person subsets reproduce the two counts and the differing weights', () => {
  const counts = new Map(examples.map(({ groups, markings }) => [groups.map(g => g.length).join(), markings.length]));
  let committees = 0;
  let marked = 0;
  const splits = new Set();
  for (let mask = 0; mask < 4096; mask++) {
    const sizes = [0, 0, 0];
    for (let i = 0; i < 12; i++) {
      if (mask & (1 << i)) sizes[i < 3 ? 0 : i < 7 ? 1 : 2]++;
    }
    if (sizes.includes(0) || sizes[0] + sizes[1] + sizes[2] !== 8) continue;
    splits.add(sizes.join());
    committees++;
    marked += counts.get(sizes.join());
  }
  assert.deepEqual(new Set(counts.keys()), splits);
  assert.equal(counts.get('3,3,2'), 18);
  assert.equal(counts.get('1,2,5'), 10);
  assert.equal(committees, 485);
  assert.equal(marked, 7560);
});
