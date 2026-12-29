import test from 'node:test';
import assert from 'node:assert/strict';
import { lap, entry, exit, extremes, missing, track } from '../app/eclipse/lap.ts';

function close(actual, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} vs ${expected}`);
}

test('a constant push measures displacement, even around corners', () => {
  for (const [distance, left, down] of [[0,0,0], [1,1,0], [2.5,2,.5], [4.5,.5,1], [5.5,0,.5], [6,0,0]]) {
    const point = track(distance);
    close(point.left, left);
    close(point.down, down);
    close(point.work, left);
  }
});

test('the two components of omitted work follow the shadow arc, not its length', () => {
  const R = 6378136.3, a = R + 700000;
  const midnight = missing(30, 0.5);
  close(midnight.left, a - Math.sqrt(a * a - R * R));
  close(midnight.down, R);
  for (const tilt of [-30, 0, 30, 35.264]) {
    const full = lap(tilt, false);
    const dark = lap(tilt, true);
    for (let i = 0; i <= 100; i++) {
      const angle = entry + (exit - entry) * i / 100;
      const part = missing(tilt, i / 100);
      close(part.total, full.work(angle) - dark.work(angle));
    }
    const end = missing(tilt, 1);
    close(end.left, 0);
    close(end.down, 2 * R);
    close(end.vertical, -dark.work(360));
  }
});

test('independent Cartesian midpoint sum: energy, impulse and both signs', () => {
  const radius = 7078136.3;
  const speed = Math.sqrt(3.986004418e14 / radius);
  const dt = 2 * Math.PI * radius / speed / 36000;
  for (const tilt of [-30, 0, 30]) for (const shadow of [false, true]) {
    const flight = lap(tilt, shadow);
    const alpha = tilt * Math.PI / 180;
    const force = 20 * 1361 / 299792458 * Math.cos(alpha) ** 2;
    let gains = 0, losses = 0, impulse = 0;
    for (let i = 0; i < 36000; i++) {
      const angle = (i + 0.5) * Math.PI / 18000;
      const x = Math.cos(angle), y = Math.sin(angle);
      if (!(shadow && x < 0 && Math.abs(y * radius) < 6378136.3)) {
        const work = (-y * -Math.cos(alpha) + x * Math.sin(alpha)) * force * speed * dt;
        gains += Math.max(work, 0);
        losses += Math.min(work, 0);
        impulse += force * dt;
      }
      if ((i + 1) % 1500 === 0) {
        const point = flight.at((i + 1) / 100);
        close(point.work, gains + losses, 0.12);
        close(point.gained, gains, 0.12);
        close(point.lost, losses, 0.12);
        close(point.impulse, impulse, 0.00002);
      }
    }
    close(flight.gains, gains, 0.12);
    close(flight.losses, losses, 0.12);
  }
});

test('the dark arc removes a fall, not all the adverse work', () => {
  const full = lap(30, false), masked = lap(30, true), reversed = lap(-30, true);
  close(full.at(360).work, 0);
  close(full.gains, 964, 0.5);
  close(full.losses, -964, 0.5);
  close(reversed.at(360).work, -434, 0.5);
  close(lap(0, true).at(360).work, 0);
  assert.equal(masked.at(entry).dark, true);
  assert.equal(masked.at(exit).dark, false);
  assert.ok(full.at(360).impulse > masked.at(360).impulse);
  close(masked.at(360).work, 434, 0.5);
  close(masked.at(360).work, -reversed.at(360).work);
  close(masked.at(360).impulse, reversed.at(360).impulse);
  close(masked.at(360).impulse / full.at(360).impulse, 0.643, 0.001);
  close(masked.at(360).work, full.at(entry).work - full.at(exit).work);
  close(masked.at(entry).work, masked.at(exit).work);
  assert.ok(masked.gains < full.gains && masked.losses < 0);
  close(masked.at(180).power, 0);
  close(full.at(150).power, 0);
  assert.ok(full.at(180).power < 0 && masked.at(345).power > 0);
});

test('first-order axis and shape match the independent one-period propagation', () => {
  const best = extremes(Math.asin(1 / Math.sqrt(3)) * 180 / Math.PI);
  close(best.shape, 333.84, 0.02);
  close(best.axis, 112, 0.5);
  close(best.axis - best.shape, -222, 0.5);
  close(extremes(0).axis, 0);
  close(extremes(0).shape, 521, 0.5);
  close(extremes(-30).shape, extremes(30).shape);
  close(extremes(-30).axis, -extremes(30).axis);
  close(extremes(90).shape, 0);
});
