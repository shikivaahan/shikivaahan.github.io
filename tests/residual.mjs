import test from 'node:test';
import assert from 'node:assert/strict';
import { areas, product } from '../app/residual/model.ts';

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-14, `${actual} vs ${expected}`);
}

test('balancing one projection leaves the other nonzero', () => {
  close(areas(.25, false).above, 1/64);
  close(areas(.25, false).below, -1/64);
  close(areas(.25, true).net, -1/60);
  close(areas(.3, true).net, 0);
  close(areas(.3, false).net, 1/60);
});

test('signed areas agree with independent three-point Gauss integration on each side', () => {
  for (let i = 40; i <= 70; i++) {
    const a = i / 200;
    for (const tilted of [false, true]) {
      const integrate = (l, r) => {
        const half = (r-l)/2, mid = (r+l)/2, d = half*Math.sqrt(3/5);
        const f = x => product(x, a, tilted);
        return half*(5*f(mid-d)+8*f(mid)+5*f(mid+d))/9;
      };
      const { above, below } = areas(a, tilted);
      close(above, integrate(0, 2*a));
      close(below, integrate(2*a, 1));
    }
  }
});

test('asymmetric samples distinguish the raw dot product from the cubic-exact test', () => {
  const x = [0, 1/4, 2/3, 1];
  const w = [1/12, 16/45, 9/20, 1/9];
  const weighted = f => x.reduce((sum, t, i) => sum + w[i]*f(t), 0);
  for (let n = 0; n <= 3; n++) close(weighted(t => t**n), 1/(n+1));
  const f = t => product(t, .25, false);
  close(weighted(f), 0);
  close(x.reduce((sum, t) => sum + f(t), 0), 17/1728);
});
