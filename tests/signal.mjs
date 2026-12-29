import test from 'node:test';
import assert from 'node:assert/strict';
import { walk, stripes, release, front } from '../app/signal/transport.ts';

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12, `${actual} vs ${expected}`);

test('same central width need not imply the same detector reach', () => {
  for (const h of [1,.5,.25,.125]) {
    for (const keepSpeed of [true,false]) {
      const { points, reach, tail, width } = walk(h, keepSpeed);
      near(points.reduce((s,p) => s + p.mass, 0), 1);
      near(points.reduce((s,p) => s + p.x*p.x*p.mass, 0), width**2);
      near(reach, keepSpeed ? 2 : 2/h);
      near(width, keepSpeed ? Math.sqrt(h) : 1);
      if (reach < 4) assert.equal(tail, 0);
      if (reach === 4) assert.equal(tail, 1 / 65536);
    }
  }
});

test('binomial law agrees with independent local redistribution at every tick', () => {
  let probabilities = [1];
  for (let tick = 0; tick <= 128; tick++) {
    const { points, tail } = walk(.125, false, tick);
    const beyond = probabilities.slice(tick + 32).reduce((sum, p) => sum + p, 0);
    if (!beyond) assert.equal(tail, 0);
    else near(tail / beyond, 1);
    const next = new Array(probabilities.length + 2).fill(0);
    for (const [i, p] of probabilities.entries()) {
      near(points[i].mass / p, 1);
      next[i] += p / 4;
      next[i + 1] += p / 2;
      next[i + 2] += p / 4;
    }
    probabilities = next;
  }
});

test('first possible arrival is one tick after the last impossible snapshot', () => {
  for (const [h, t] of [[.5, 1], [.25, .5], [.125, .25]]) {
    const at = front(h, false, t);
    assert.equal(at.arrival, t);
    assert.equal(at.x, 4);
    assert.equal(walk(h, false, at.tick - 1).tail, 0);
    assert.equal(walk(h, false, at.tick).tail, 4 ** (-4 / h));
    assert.equal(front(h, true, 1).x, 2);
  }
});

test('each replay traces the same coin pairs, including both kinds of stay', () => {
  const paths = release(73519);
  assert.deepEqual(paths, release(73519));
  const moves = new Set();
  for (const { coins, positions } of paths) {
    let x = 0;
    for (const [i, pair] of coins.entries()) {
      moves.add(pair);
      if (pair === "HH") x += .5;
      if (pair === "TT") x -= .5;
      assert.equal(positions[i+1], x);
    }
  }
  assert.deepEqual(moves, new Set(["TT", "HT", "TH", "HH"]));
});

test('one quarter wavelength cancels, half a wavelength reverses', () => {
  for (const x of [0,.11,.25,.44,.5,.9]) {
    const start = stripes(x,0);
    near(stripes(x,.25).sum, 0);
    near(stripes(x,.5).sum, -start.sum);
    near(stripes(x,.5).diffusion, start.sum * Math.exp(-1));
  }
});
