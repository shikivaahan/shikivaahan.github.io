import test from 'node:test';
import assert from 'node:assert/strict';
import { experiment } from '../app/probe/readout.ts';

test('the best corner cut misses only (1,1); tree recovers both diagonals', () => {
  for (const model of ['Copy x', 'Absolute difference']) {
    const line = experiment('Line', model, 'Change y');
    const tree = experiment('Tree', model, 'Change y');
    assert.deepEqual(line.states.map(s => s.prediction), [0, 1, 1, 1]);
    assert.deepEqual(tree.states.map(s => s.prediction), [0, 1, 1, 0]);
    assert.equal(line.correct, 3);
    assert.equal(tree.correct, 4);
  }
});

test('only the y intervention distinguishes the two models by flip count', () => {
  for (const decoder of ['Line', 'Tree']) {
    for (const flip of ['Change y', 'Change x']) {
      const copy = experiment(decoder, 'Copy x', flip);
      const difference = experiment(decoder, 'Absolute difference', flip);
      assert.deepEqual(copy.states.map(s => s.value), [0, 1, 0, 1]);
      assert.deepEqual(difference.states.map(s => s.value), [0, 1, 1, 0]);
      assert.equal(copy.changedPairs, flip === 'Change y' ? 0 : 2);
      assert.equal(difference.changedPairs, 2);
    }
  }
});
