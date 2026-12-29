import test from 'node:test';
import assert from 'node:assert/strict';
import { year, tilt, sun, peaks, response, declination, fieldAt, orbit, pole, daylightSamples, north, atLatitude, passageSeconds } from '../app/seasons/solar.ts';

function near(actual, expected, tolerance) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} vs ${expected}`);
}

test('daily mean agrees with direct quadrature including the night', () => {
  for (const [latitude, delta] of [[0, 0], [20, tilt], [tilt, -tilt]]) {
    const day = sun(latitude, delta);
    let mean = 0;
    for (let i = 0; i < 24000; i++) mean += day.power(i / 1000) / 24000;
    near(mean, day.mean, 0.00001);
    near(day.power(12 - day.hours / 2), 0, 1e-9);
    near(day.power(12), 1361 * Math.cos((latitude - delta) * Math.PI / 180), 1e-9);
    assert.equal(day.power(0), 0);
  }
  near(sun(0, tilt).hours, 12, 1e-9);
  assert.ok(sun(20, tilt).mean > sun(20, 20).mean);
});

test('rotating field meets the projected terminator and integrates the intercepted beam', () => {
  for (const [latitude, delta] of [[0,0],[20,20],[20,tilt],[tilt,-tilt]]) {
    const day = sun(latitude, delta);
    const d = delta * Math.PI / 180;
    let received = 0;
    for (let i = 0; i < 1440; i++) {
      const h = (i + .5) / 60;
      const { x, y, z } = fieldAt(latitude, h);
      near(Math.hypot(x,y,z), 1, 1e-12);
      const projection = x * Math.cos(d) + z * Math.sin(d);
      near(Math.sin(day.elevation(h) * Math.PI / 180), projection, 1e-12);
      assert.equal(x > -Math.sin(d) * Math.sqrt(1 - y*y), day.power(h) > 0);
      received += 1361 * Math.max(0, projection) * 60e-6;
      near(day.energy((i+1)/60), received, .00006);
    }
    near(day.energy(12), day.mean * .0432, 1e-10);
    near(day.energy(24), day.mean * .0864, 1e-10);
  }
  assert.ok(fieldAt(20,6).y > 0 && fieldAt(20,18).y < 0);
});

test('at 20° N the longer day wins despite lower noon intensity', () => {
  const overhead = sun(20,20), june = sun(20,tilt);
  near(overhead.noon,1361,1e-9);
  near(june.noon,1358.548,.0005);
  near(june.hours - overhead.hours,.195595,.000001);
  near(overhead.energy(24),40.220,.0005);
  near(june.energy(24),40.672,.0005);
  assert.ok(june.power(8) > overhead.power(8) && june.power(12) < overhead.power(12));
});

test('fixed projected pole gives the correct subsolar latitude around a circular orbit', () => {
  near(Math.hypot(pole.x,pole.y,pole.z), 1, 1e-12);
  for (let i = -90; i <= 90; i++) {
    const date = i * year / 180;
    const { x,y,z } = orbit(date);
    near(Math.hypot(x,y,z), 1, 1e-12);
    near(Math.asin(-x*pole.x-y*pole.y-z*pole.z)*180/Math.PI, declination(date), 1e-10);
  }
  near(declination(peaks(20).noon), 20, 1e-10);
  near(declination(year/4), 0, 1e-10);
  near(declination(year/2), -tilt, 1e-10);
});

test('the independently integrated June curvature changes sign at 14.368° N', () => {
  function sum(latitude, date) {
    const phi = latitude * Math.PI / 180;
    const delta = declination(date) * Math.PI / 180;
    let flux = 0;
    for (let i = 0; i < 100000; i++) {
      const h = (i+.5) * 2 * Math.PI / 100000;
      flux += Math.max(0, Math.cos(phi)*Math.cos(delta)*Math.cos(h)+Math.sin(phi)*Math.sin(delta));
    }
    return flux;
  }
  assert.ok(sum(14.367, .5) > sum(14.367, 0));
  assert.ok(sum(14.369, .5) < sum(14.369, 0));
});

test('analytic peaks agree with the Python table, including the shallow dip', () => {
  for (const [latitude, separation, dip] of [[0,182.6,35.75],[5,141.7,15.82],[10,93.8,3.63],[12,68.4,1.09],[14,26.7,0.027],[15,0,0]]) {
    const result = peaks(latitude);
    near(2 * result.daily, separation, 0.05);
    near(result.dip, dip, latitude === 14 ? 0.0005 : 0.005);
  }
  assert.ok(peaks(14.367).daily > 0);
  assert.equal(peaks(14.369).daily, 0);
  assert.ok(peaks(20).noon > 0);
  assert.equal(peaks(tilt).noon, 0);
});

test('periodic response matches independent FFT transition brackets', () => {
  for (const [tau, latitude] of [[10,13.3],[30,9.1],[60,5.9]]) {
    assert.equal(response(latitude - 0.06, tau).maxima.length, 2);
    assert.equal(response(latitude + 0.06, tau).maxima.length, 1);
    const { maxima, values } = response(0, tau);
    near(maxima[1] - maxima[0], year / 2, 1e-6);
    near(values.reduce((a,b) => a+b) / values.length, 0, 1e-8);
  }
});

test('two nearby days have no interpolated gain before either sunrise', () => {
  const a = sun(20, 20), b = sun(20, 20.2);
  const { times, fractions } = daylightSamples(4, 20, a, b);
  const i = times.findIndex(t => t > 5 + 29/60);
  for (const t of [times[i-1], times[i]]) near(b.power(t) - a.power(t), 0, 1e-9);
  for (const day of [a,b]) for (const sign of [-1,1]) {
    const index = times.indexOf(12 + sign * day.hours / 2);
    near(4 + 16 * fractions[index], times[index], 1e-12);
    near(day.power(times[index]), 0, 1e-9);
  }
});

test('latitude sweep holds before and after merging; all slider stops round trip', () => {
  for (let i = 0; i <= 2344; i++) assert.equal(north(atLatitude(i / 100)), i / 100);
  for (const seconds of [13,14,15]) assert.ok(peaks(north(seconds / passageSeconds)).daily > 0);
  for (const seconds of [17,18,19]) assert.equal(peaks(north(seconds / passageSeconds)).daily, 0);
});
