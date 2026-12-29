import test from 'node:test';
import assert from 'node:assert/strict';
import { routes } from '../app/recurrence/routes.ts';

test('the two copies of the degree-two perturbation meet at degree four', () => {
  assert.deepEqual(routes(0.75, 1), { via: 105/64, direct: -48/64, net: 57/64, allowance: 153/64 });
});

test('the finite difference of the recurrence agrees even at zero and endpoints', () => {
  for (let i = -16; i <= 16; i++) for (const sign of [-1, 1]) {
    const x = i / 16;
    const p2 = (3*x*x-1)/2 + sign;
    const p3 = (5*x*p2 - 2*x)/3;
    const p4 = (7*x*p3 - 3*p2)/4;
    const effect = p4 - (35*x**4 - 30*x*x + 3)/8;
    const { net, allowance } = routes(x, sign);
    assert.ok(Math.abs(effect-net) < 1e-14);
    assert.ok(Math.abs(net) <= allowance);
    assert.equal(allowance === Math.abs(net), x === 0);
  }
});
