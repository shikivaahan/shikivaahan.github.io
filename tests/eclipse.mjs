import test from 'node:test';
import assert from 'node:assert/strict';
import { lap, entry, exit, extremes } from '../app/eclipse/lap.ts';

function close(actual, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} vs ${expected}`);
}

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
