import assert from "node:assert/strict";
import test from "node:test";
import { schedules } from "../app/race/model.ts";

test("choose the two positions of A; only disjoint read/write intervals accumulate", () => {
  const expected = [];
  for (let i = 0; i < 3; ++i) {
    for (let j = i + 1; j < 4; ++j) {
      const order = [..."BBBB"];
      order[i] = order[j] = "A";
      expected.push({ order: order.join(""), count: j === 1 || i === 2 ? 2 : 1 });
    }
  }
  assert.deepEqual(schedules("split").endings, expected);
});

test("both reads force failure before the first write", () => {
  const first = schedules("split").next.A;
  assert.deepEqual(new Set(first.endings.map(e => e.count)), new Set([1, 2]));
  const both = first.next.B;
  assert.deepEqual(both.endings, [{ order: "ABAB", count: 1 }, { order: "ABBA", count: 1 }]);
  assert.deepEqual(both.next.A.next.B.trace.map(s => [s.count, s.writes]),
    [[0, 0], [0, 0], [1, 1], [1, 2]]);
});

test("one split writer can overwrite even an indivisible addition", () => {
  assert.deepEqual(schedules("mixed").endings, [
    { order: "AAB", count: 2 }, { order: "ABA", count: 1 }, { order: "BAA", count: 2 },
  ]);
});

test("both atomic orders preserve count = writes at every prefix", () => {
  const root = schedules("combined");
  assert.deepEqual(root.endings, [{ order: "AB", count: 2 }, { order: "BA", count: 2 }]);
  for (const { order } of root.endings) {
    const leaf = root.next[order[0]].next[order[1]];
    assert.deepEqual(leaf.trace.map(s => [s.count, s.writes]), [[1, 1], [2, 2]]);
  }
});
