import test from 'node:test';
import assert from 'node:assert/strict';
import { compare, history, physical, visit } from '../app/springs/motion.ts';
import { centres, halfWidth, helix, rest, scale, wall, width } from '../app/springs/geometry.ts';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-13, `${a} vs ${b}`);

test('the first solve reads rest; the next reads a moving neighbour already one step ahead', () => {
  for (const h of [1, 1/2, 1/16]) {
    const { before, partial, split } = compare(1, h, false);
    const x = Math.sin(Math.SQRT2*h)/Math.SQRT2;
    near(before.right.x, 0);
    near(partial.left.x, x);
    near(partial.right.x, 0);
    near(partial.right.v, 1);
    near(split.right.x - x, x*(1-Math.cos(Math.SQRT2*h))/2);
    near(split.right.v - split.left.v, x*x);
  }
});

test('switching the loop permutes the states but cannot move the exact solution or drain energy', () => {
  for (const n of [1, 2, 4, 8, 16, 32]) {
    for (let k = 0; k <= 6*n; k++) {
      const { coupled, split, partial } = compare(k, 1/n, false);
      const other = compare(k, 1/n, true);
      near(coupled.left.x, Math.sin(k/n));
      near(coupled.right.v, Math.cos(k/n));
      assert.equal(coupled.extension, 0);
      assert.deepEqual(other.split.left, split.right);
      assert.deepEqual(other.split.right, split.left);
      for (const state of [coupled, split, partial, other.partial]) {
        const { left: {x, v}, right: {x: y, v: w} } = state;
        near(state.total, 1);
        near(state.total, (v*v+w*w)/2 + x*x + y*y - x*y);
        near(state.middle, (y-x)**2/2);
      }
    }
  }
});

test('at t=1 the split converges towards the coupled motion and matches order.py', () => {
  const gap = n => compare(n, 1/n, false).split.extension;
  assert.equal(gap(16).toFixed(5), '0.02189');
  assert.ok(Math.abs(gap(16)/gap(32)-2) < 0.01);
});

test('a single shove excites both modes and transfers motion to the initially stationary block', () => {
  const start = physical(0, false);
  assert.deepEqual(start.left, { x: 0, v: 1 });
  assert.deepEqual(start.right, { x: 0, v: 0 });
  const peak = physical(Math.PI / (2 * Math.sqrt(3)), false);
  near(peak.extension, -1 / Math.sqrt(3));
  near(peak.left.v, peak.right.v);
  // Differentiate velocities independently of the normal-mode derivation.
  const dt = 1e-5;
  for (const t of [0, .4, 1, 2.1, 4*Math.PI]) {
    const { left, right, total } = physical(t, false);
    const a = physical(t-dt, false), b = physical(t+dt, false);
    near(total, .5);
    assert.ok(Math.abs((b.left.v-a.left.v)/(2*dt) - (right.x-2*left.x)) < 1e-9);
    assert.ok(Math.abs((b.right.v-a.right.v)/(2*dt) - (left.x-2*right.x)) < 1e-9);
  }
});

test('a partial visit keeps the other velocity, uses the new equilibrium and conserves energy throughout', () => {
  const start = physical(0);
  const first = visit(start, 'left', 1);
  for (const elapsed of [0, .25, .5, .75, 1]) {
    const leftSolve = visit(start, 'left', elapsed);
    const rightSolve = visit(first, 'right', elapsed);
    assert.deepEqual(leftSolve.right, start.right);
    assert.deepEqual(rightSolve.left, first.left);
    near(leftSolve.total, 1);
    near(rightSolve.total, 1);
    const a = Math.SQRT2 * elapsed;
    near(rightSolve.right.x-leftSolve.left.x, first.left.x * (1-Math.cos(a))/2);
    near(rightSolve.right.v-leftSolve.left.v, first.left.x * Math.sin(a)/Math.SQRT2);
  }
});

test('standard extension, energy diversion and refinement on the playback grid', () => {
  for (const sign of [-1, 1]) {
    const reversed = sign < 0;
    const grid = history(6, 1, reversed);
    near(grid[1].extension, sign * .29476809478908816);
    near(grid[6].middle, .30703132351393525);
    near(history(32, 1/32, reversed)[32].extension, sign * .010949217306446712);
    for (let i=0; i<6; i++) {
      const sample = compare(i+.25, 1, reversed, grid);
      const a = reversed ? 'right' : 'left', b = reversed ? 'left' : 'right';
      assert.deepEqual(sample.before, grid[i]);
      assert.deepEqual(sample.split, visit(visit(grid[i],a,.25),b,.25));
      near(sample.split.total, 1);
      near(sample.coupled.left.x, Math.sin(i+.25));
    }
  }
});

test('faces meet the end wires and spring lengths follow displacements across both motion directions', () => {
  for (const reverse of [false,true]) {
    const grid = history(6, 1, reverse);
    const frames = Array.from({length: 121}, (_, i) => compare(i/20, 1, reverse, grid).split);
    for (const s of frames.concat(physical(Math.PI/2), physical(3*Math.PI/2))) {
      const [a,b] = centres(s.left.x,s.right.x);
      const joins = [[wall,a-halfWidth],[a+halfWidth,b-halfWidth],[b+halfWidth,width-wall]];
      const stretch = [s.left.x,s.extension,-s.right.x];
      for (const [i,[l,r]] of joins.entries()) {
        const {pitch, front, back} = helix(l,r);
        assert.ok(pitch > 6.4);
        assert.ok(Math.abs(r-l-rest-scale*stretch[i]) < 2e-13);
        const attachment = back.slice(back.lastIndexOf('M')+1).split('h')[0].split(' ').map(Number);
        assert.deepEqual(attachment,[l,0]);
        near(Number(front.slice(front.lastIndexOf('H')+1)), r);
      }
    }
  }
});
