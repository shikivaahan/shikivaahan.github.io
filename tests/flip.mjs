import test from 'node:test';
import assert from 'node:assert/strict';
import { simulate, hz } from '../app/flip/model.ts';

test('the fixed stars see the same momentum vector throughout a flip', () => {
  for (const axis of ['x','y','z']) for (const mass of [5,7,8]) {
    const {frames, A, B, C, H} = simulate(mass, axis, .1);
    const energy = ({x,y,z}) => (A*x*x + B*y*y + C*z*z)/2;
    for (const f of frames) {
      for (let j=0; j<3; j++) {
        const h = A*f.x*f.X[j] + B*f.y*f.Y[j] + C*f.z*f.N[j];
        assert.ok(Math.abs(h-H[j]) < 1e-7);
      }
      assert.ok(Math.abs(energy(f)-energy(frames[0])) < 1e-8);
      assert.ok(Math.abs(f.speed-frames[0].speed) < 1e-8);
    }
  }
});

test('an unperturbed quarter turn and a symmetric cross need no instability', () => {
  for (const [mass, error] of [[7,0],[5,.1]]) {
    const {frames, reversal, crossing} = simulate(mass, 'y', error);
    assert.equal(reversal, -1);
    const rate = Math.hypot(1,error);
    assert.equal(crossing, Math.ceil(hz*Math.PI/(2*rate)));
    frames.forEach(({N}, i) => assert.ok(Math.abs(N[2]-Math.cos(rate*i/hz)) < 1e-8));
  }
  assert.equal(simulate(7,'z',.1).crossing, -1);
});

test('first y reversal agrees with independent separated quadrature', () => {
  // y=cos(u), z=-sqrt(k) sin(u), x²=error²+sin²(u).
  for (const e of [.001,.01,.1]) {
    const {reversal, crossing} = simulate(7,'y',e);
    const du = Math.PI/40000;
    let t=0;
    for (let i=0;i<20000;i++) t += du/Math.sqrt(.4*(e*e+Math.sin((i+.5)*du)**2));
    assert.equal(reversal, Math.ceil(t*hz));
    assert.ok(crossing > 0 && crossing < reversal);
  }
});
