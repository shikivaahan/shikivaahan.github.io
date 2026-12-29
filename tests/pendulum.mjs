import test from 'node:test';
import assert from 'node:assert/strict';
import { chain, release } from '../app/pendulum/model.ts';

function close(x, y, tolerance = 1e-10) {
  assert.ok(Math.abs(x-y) < tolerance, `${x} versus ${y}`);
}

test('one metre: nonzero momentum moves the bob and a small swing takes the predicted time', () => {
  const { rates, step } = chain(1);
  close(rates(new Float64Array([0, 2]))[0], 2);
  const state = new Float64Array([0.001, 0]);
  const h = 1/480;
  for (let i = 0; i < 480; i++) {
    const prev = state[0];
    step(state, h);
    if (state[0] <= 0) {
      close(4*h*(i + prev/(prev-state[0])), 2*Math.PI/Math.sqrt(9.81), 2e-7);
      return;
    }
  }
  assert.fail('no vertical crossing');
});

test('horizontal release: every bob accelerates down but only rod one has angular acceleration', () => {
  for (const n of [1, 2, 3, 4, 10]) {
    const { rates } = chain(n);
    const state = new Float64Array(2*n).fill(Math.PI/2, 0, n);
    const derivative = rates(state);
    for (let i = 0; i < n; i++) {
      close(derivative[i], 0);
      close(derivative[n+i], -9.81*(n-i));
    }
    // At rest, differentiate M ω = p: M α = dp/dt.
    state.set(derivative.subarray(n), n);
    const alpha = rates(state);
    close(alpha[0], -9.81);
    for (let i = 1; i < n; i++) close(alpha[i], 0);
  }
});

test('bent moving chain: recover angle rates and momentum derivatives from Cartesian velocities', () => {
  const angles = [0.23, 1.4, -0.91, 1.1], omega = [-2, 0.7, 3.1, -1.4];
  let vx = 0, vy = 0;
  const velocities = angles.map((a, i) => {
    vx += omega[i]*Math.cos(a);
    vy -= omega[i]*Math.sin(a);
    return [vx, vy];
  });
  const p = [], dp = [];
  for (const [i, a] of angles.entries()) {
    let tangent = 0, radial = 0;
    for (const [x, y] of velocities.slice(i)) {
      tangent += x*Math.cos(a) - y*Math.sin(a);
      radial += x*Math.sin(a) + y*Math.cos(a);
    }
    p.push(tangent);
    dp.push(-omega[i]*radial - (4-i)*9.81*Math.sin(a));
  }
  const result = chain(4).rates(new Float64Array([...angles, ...p]));
  [...omega, ...dp].forEach((expected, i) => close(result[i], expected));
});

test('six-second energy residuals and independent step refinement of the tip', () => {
  for (const n of [1, 2, 3, 4]) {
    const [coarse, fine, finer] = [1, 8, 16].map(s => release(n, s).frames);
    const peak = frames => Math.max(...frames.map(f => Math.abs(f.energy - frames[0].energy)));
    assert.ok(peak(fine) < 6e-7 && peak(fine) < peak(coarse)/1000);
    if (n === 4) {
      close(peak(coarse), 0.00469, 5e-6);
      close(peak(fine), 5.43e-7, 5e-10);
    }
    for (const [i, frame] of fine.entries()) {
      const tip = frame.bobs.at(-1), ref = finer[i].bobs.at(-1);
      assert.ok(Math.hypot(tip.x-ref.x, tip.y-ref.y) < 1e-5);
    }
  }
});
