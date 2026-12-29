import test from 'node:test';
import assert from 'node:assert/strict';
import { direct, reduced, routes } from '../app/dependencies/model.ts';

test('parseBExp distances match BFS on both published edge lists at 2c0d52ee', () => {
  for (const [graph, links, distribution] of [
    [direct, 79, [4,8,5,10,6,2]], [reduced, 61, [1,6,2,10,11,5]]
  ]) {
    assert.equal(Object.values(graph).flat().length, links);
    const paths = routes(graph);
    assert.equal(paths.size, 35);
    const counts = distribution.map(() => 0);
    for (const p of paths.values()) counts[p.length-2]++;
    assert.deepEqual(counts, distribution);
  }
  assert.deepEqual(reduced.parseBExp, ['parseAtomicExp']);
  assert.equal(routes(reduced).get('optionE').length - 1, 6);
});

test('every task retains its descendants, and every retained edge is essential', () => {
  function visit(graph, task, seen = new Set()) {
    for (const child of graph[task]) if (!seen.has(child)) visit(graph, child, seen.add(child));
    return seen;
  }
  for (const task of Object.keys(direct)) {
    assert.deepEqual(visit(reduced, task), visit(direct, task));
    for (const child of reduced[task]) {
      const less = { ...reduced, [task]: reduced[task].filter(t => t !== child) };
      assert.ok(!visit(less, task).has(child));
    }
  }
});
