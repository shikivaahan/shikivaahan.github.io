import assert from 'node:assert/strict';
import test from 'node:test';
import { links, critical, tangent, energyShare, patchWidth, section } from '../app/buckling/model.ts';

test('signed roots separate restoring and overturning moments', () => {
  const [a, b] = links;
  assert.equal(critical(a), -8);
  assert.equal(critical(b), 12);
  for (const link of links) {
    const load = critical(link);
    assert.equal(tangent(link, load).stiffness, 0);
    assert.ok(tangent(link, 0.99 * load).stiffness > 0);
    assert.ok(tangent(link, 1.01 * load).stiffness < 0);
    assert.ok(tangent(link, -load).stiffness > 0);
  }
});

test('tangents match the derivative of the exact resisting moment', () => {
  for (const load of [-12, -8, 0, 1, 12, 14]) {
    const angle = 1e-5;
    for (const [index, link] of links.entries()) {
      const moment = index === 0 ? 8 * angle + load * Math.sin(angle) : 12 * angle - load * Math.sin(angle);
      assert.ok(Math.abs(moment / angle - tangent(link, load).stiffness) < 1e-9);
    }
  }
});

test('patch shares integrate squared curvature of the plotted displacement', () => {
  const h = 1e-4;
  const patches = [0, .2, .4, .6, .8];
  const bending = patches.map(start => {
    let total = 0;
    for (let j = 1; j < patchWidth / h; j++) {
      const x = start + j * h;
      const second = section(x + h).displacement - 2 * section(x).displacement + section(x - h).displacement;
      total += second ** 2;
    }
    return total;
  });
  const sum = bending.reduce((a, b) => a + b);
  patches.forEach((start, i) => assert.ok(Math.abs(bending[i] / sum - energyShare(start)) < 1e-5));
  assert.ok(energyShare(0) > 29 * energyShare(.8));
  assert.ok(section(.2).displacement < .05);
});
