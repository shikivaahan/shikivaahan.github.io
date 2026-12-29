import test from 'node:test';
import assert from 'node:assert/strict';
import { year, tilt, sun, peaks, response } from '../app/seasons/solar.ts';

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
