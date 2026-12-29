import test from 'node:test';
import assert from 'node:assert/strict';
import { flight, optimum, periodMinutes } from '../app/eclipse/freeFlight.ts';

const a = 7078136.3, mu = 3.986004418e14;
const close = (x, y, tol) => assert.ok(Math.abs(x - y) < tol, `${x} vs ${y}`);

for (const tilt of [0, optimum]) {
  const { at, cutoff } = flight(tilt);
  test(`free flight at ${tilt} radians: optical work against change in Kepler energy`, () => {
    function contact(lo, hi) {
      const lit = at(lo).lit;
      for (let i = 0; i < 45; i++) {
        const mid = (lo + hi) / 2;
        if (at(mid).lit === lit) lo = mid;
        else hi = mid;
      }
      const point = at(hi);
      assert.ok(point.x < 0);
      close(Math.abs(point.y) * a, 6378136.3, 1e-5);
      return point;
    }
    const entry = contact(.25, .5), exit = contact(.5, .75);
    const dx = entry.x - 1 + cutoff.x - exit.x;
    const dy = entry.y + cutoff.y - exit.y;
    const work = a * 20 * 1361 / 299792458 * Math.cos(tilt)**2 * (dy*Math.sin(tilt) - dx*Math.cos(tilt));
    const energy = mu / (2*a) - mu / (2*(a + cutoff.size));
    close(energy, work, 1e-4);
    close(cutoff.size, tilt ? 112 : 0, .15);
    close(cutoff.spread, tilt ? 333.84 : 521, .5);
    assert.equal(at(1).lit, false);
  });

  test(`coast at ${tilt} radians: Kepler period, conserved size and both extreme heights`, () => {
    const end = at(2);
    close(end.minutes / periodMinutes - 1, ((a + cutoff.size) / a)**1.5, 1e-12);
    close(end.x, cutoff.x, 1e-9);
    close(end.y, cutoff.y, 1e-9);
    let min = Infinity, max = -Infinity;
    for (let i = 0; i <= 3000; i++) {
      const point = at(2 * i / 3000);
      assert.ok(Math.abs(point.height) < 600 && Math.abs(point.size) < 600);
      if (i < 1500) continue;
      close(point.size, cutoff.size, .0001);
      min = Math.min(min, point.height);
      max = Math.max(max, point.height);
    }
    close(min, cutoff.size - cutoff.spread, .002);
    close(max, cutoff.size + cutoff.spread, .002);
  });
}
