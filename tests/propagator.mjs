import test from 'node:test';
import assert from 'node:assert/strict';
import { spin } from '../app/propagator/torque.ts';
import { flight } from '../app/propagator/flight.ts';

function close(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} vs ${expected}`);
}

test('fixed tilt, opposite lever arm: same force, opposite torque', () => {
  for (const phase of [0, 45, 110, 180]) {
    const a = spin(phase, 3, false);
    const b = spin(phase + 180, 3, false);
    close(a.force, 2 * (1361 / 299792458) * 100 * 2 / 3 * 1e6);
    close(a.force, b.force);
    close(a.tx, -b.tx);
    close(a.ty, -b.ty);
    close(a.tx * a.x + a.ty * a.y, 0);
    close(Math.hypot(a.tx, a.ty), a.force * 0.03);
  }
  close(spin(90, 5, false).tx, -spin(0, 5, false).ty);
  close(spin(20, 0, false).ty, 0);
});

test('direct light vanishes but accumulated angular impulse survives eclipse', () => {
  for (const cut of [true, false]) {
    let hx = 0, hy = 0;
    const dt = 60 / 3600;
    for (let i = 0; i < 3600; i++) {
      const t = spin((i + 0.5) / 10, 4, cut);
      hx += t.tx * dt;
      hy += t.ty * dt;
      if ((i + 1) % 450 === 0) {
        const state = spin((i + 1) / 10, 4, cut);
        close(state.hx, hx, 0.0001);
        close(state.hy, hy, 0.0001);
      }
    }
    const end = spin(360, 4, cut);
    close(end.hy, 0);
    if (cut) {
      close(end.force, 0);
      close(end.tx, 0);
      close(end.ty, 0);
      close(end.hx, spin(180, 4, false).hx);
      assert.ok(end.hx < 0);
    } else close(end.hx, 0);
  }
});

const headOn = 8 * 1361 / 299792458;

test('centred spinning mirror matches constant acceleration, even across shutter closure', () => {
  const { at } = flight({ offset: 0, rpm: 0.5, shutter: true });
  for (const time of [0, 29.25, 299.9, 300, 480]) {
    const t = Math.min(time, 300);
    const s = at(time);
    close(s.projected, 4 * Math.sqrt(2/3));
    close(s.u[1], Math.sin(time * Math.PI / 60), 3e-7);
    for (const [i, cosine] of [1/Math.sqrt(3), 0, Math.sqrt(2/3)].entries()) {
      const a = -headOn * (2/3) * cosine;
      close(s.force[i], time < 300 ? a : 0);
      close(s.v[i], a * t);
      close(s.r[i], a * t * (time - t/2));
      close(s.r[i], s.reference[i]);
    }
  }
});

test('no spin: rotational work gives the exact rate, including a change of face', () => {
  const start = Math.asin(1/Math.sqrt(3));
  const integral = angle => angle/2 + Math.sin(2*angle)/4;
  for (const offset of [-0.2, 0.2]) {
    const { at } = flight({ offset, rpm: 0, shutter: false });
    const initial = at(0);
    close(initial.torque, offset * headOn * 2/3);
    for (const t of [100, 300, 400, 480]) {
      const { n, omega, r } = at(t);
      const angle = Math.atan2(n[0], n[2]);
      const work = offset * headOn * ((n[2] < 0 ? Math.PI/2 - integral(angle) : integral(angle)) - integral(start));
      close(omega[1] ** 2 / 6, work, 2e-13);
      close(r[1], 0);
    }
    if (offset < 0) {
      assert.ok(at(300).force[0] > 0 && at(300).v[0] < 0);
      close(at(480).r[0], -0.94, 0.005);
    } else {
      assert.ok(at(480).n[2] < 0 && at(480).torque < 0 && at(480).force[2] < 0);
    }
  }
});

test('in darkness a wobbling sail coasts and conserves angular momentum in space', () => {
  const { at } = flight({ offset: -0.2, rpm: 0.05, shutter: true });
  function momentum(s, i) {
    return (s.u[i]*s.omega[0] + s.across[i]*s.omega[1] + 2*s.n[i]*s.omega[2])/3;
  }
  const cut = at(300);
  assert.ok(cut.r[1] > 0.09);
  for (const time of [300, 364.2, 480]) {
    const s = at(time);
    close(s.torque, 0);
    for (let i = 0; i < 3; i++) {
      close(momentum(s, i), momentum(cut, i), 1e-12);
      close(s.r[i], cut.r[i] + cut.v[i]*(time-300));
    }
  }
});

test('halving the step resolves the moving lever and the transverse displacement', () => {
  for (const rpm of [0.05, 0.5]) {
    const setup = { offset: 0.2, rpm, shutter: false };
    const coarse = flight(setup), fine = flight(setup, 2);
    for (let t = 0; t <= 480; t += 15) {
      const a = coarse.at(t), b = fine.at(t);
      for (let i = 0; i < 3; i++) {
        close(a.r[i], b.r[i], 1e-7);
        close(a.n[i], b.n[i], 1e-7);
      }
    }
  }
});
