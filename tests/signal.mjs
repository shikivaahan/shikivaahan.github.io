import test from 'node:test';
import assert from 'node:assert/strict';
import { walk, stripes } from '../app/signal/transport.ts';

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

test('one quarter wavelength cancels, half a wavelength reverses', () => {
  for (const x of [0,.11,.25,.44,.5,.9]) {
    const start = stripes(x,0);
    near(stripes(x,.25).sum, 0);
    near(stripes(x,.5).sum, -start.sum);
    near(stripes(x,.5).diffusion, start.sum * Math.exp(-1));
  }
});
