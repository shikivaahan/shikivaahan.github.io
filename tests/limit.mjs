import test from 'node:test';
import assert from 'node:assert/strict';
import { input, response } from '../app/limit/response.ts';

const pi = Math.PI;
function close(actual, expected, tol = 1e-12) {
  assert.ok(Math.abs(actual - expected) < tol, `${actual} vs ${expected}`);
}

test('responses match independent midpoint integration of the impulse response', () => {
  for (const drive of ['Step', 'Sine', 'One cycle']) {
    close(response(drive, 0), 0);
    for (const t of [0.2, 1.8, 2 * pi, 2 * pi + 0.15, 5 * pi]) {
      const h = t / 20000;
      let integral = 0;
      for (let i = 0; i < 20000; i++) {
        const u = (i + 0.5) * h;
        const forcing = drive === 'Step' ? 1 : drive === 'One cycle' && u > 2 * pi ? 0 : Math.sin(u);
        integral += h * Math.exp(u - t) * forcing;
      }
      close(response(drive, t), integral, 5e-8);
    }
  }
});

test('ending the sine removes the drive without resetting the output', () => {
  close(input('One cycle', 1.5 * pi), -1);
  close(input('One cycle', 2.5 * pi), 0);
  close(input('Sine', 2.5 * pi), 1);
  close(response('One cycle', 2 * pi), response('Sine', 2 * pi));
  close(response('One cycle', 2 * pi + 1), response('Sine', 2 * pi) / Math.E);
});

test('late half-period samples alternate only for sustained forcing', () => {
  for (const n of [100, 101]) {
    close(response('Step', n * pi), 1);
    close(response('One cycle', n * pi), 0);
    close(response('Sine', n * pi), n % 2 ? 0.5 : -0.5);
  }
});
