import test from "node:test";
import assert from "node:assert/strict";
import { distance, tail, energy, gain, peakStep } from "../app/models.ts";
import { readFileSync } from "node:fs";
import { rates } from "../app/quadrature/branches.ts";
import {
  accumulate,
  separation,
  impulse,
} from "../app/precision/arithmetic.ts";
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} vs ${b}`);
test("matrix iteration, peak and independently accumulated tail", () => {
  let x = 0,
    y = 1,
    sum = 0;
  const d = [];
  for (let i = 0; i < 4000; i++) {
    d.push(Math.hypot(x, y));
    [x, y] = [0.99 * (x + y), 0.99 * y];
  }
  assert.equal(d.indexOf(Math.max(...d)), 99);
  near(d[99], 36.6051014011);
  for (let i = d.length - 1; i >= 0; i--) {
    sum += d[i] ** 2;
    near(distance(i), d[i]);
    near(tail(i), sum);
  }
});
test("optimal directions attain the envelope and the discrete global peak", () => {
  for (const [r, peak] of [
    [0.5, 0],
    [0.9, 9],
    [0.99, 99],
    [0.999, 999],
  ]) {
    assert.equal(peakStep(r), peak);
    for (let k = 0; k <= 5000; k++) {
      const theta = (Math.PI - Math.atan2(2, k)) / 2;
      const x = Math.cos(theta),
        y = Math.sin(theta);
      near(r ** k * Math.hypot(x + k * y, y), gain(r, k));
      assert(gain(r, k) <= gain(r, peak));
    }
    for (const [x, y] of [
      [1, 0],
      [0, 1],
      [-0.8, 0.6],
    ]) {
      const drop = energy(r, x, y) - energy(r, r * (x + y), r * y);
      assert(Math.abs(drop - 1) < 1e-6);
    }
  }
});

test("both spectral branches match independently assembled matrices", () => {
  const table = readFileSync(
    new URL("../public/quadrature/spectrum.csv", import.meta.url),
    "utf8",
  );
  for (const line of table.trim().split(/\r?\n/).slice(1)) {
    const [n, w, slow, fast] = line.split(",").map(Number);
    const { first, limit } = rates(n, w);
    near(first, slow);
    near(limit, (2 * n * n) / fast);
  }
  assert(rates(64, 1 / 3).limit > 0.07);
  assert(rates(64, 3 / 5).limit < 0.07);
});

test("fixed impulse rounds to the predicted staircase, residual survives", () => {
  for (let e = 0; e <= 17; e++) {
    const n = 2 ** e;
    const a = accumulate(n);
    near(a.naive, (n * Math.round((impulse * 2048) / n)) / 2048);
    near(a.compensated, Math.round(impulse * 2048) / 2048);
    assert(Math.abs(a.retained - impulse) < 1e-6);
  }
});
test("product cancellation precedes the collapse of stored inputs", () => {
  for (let e = 0; e <= 26; e++) {
    const a = separation(e);
    assert.equal(a.direct, Number(e < 24));
    assert.equal(a.expanded, Number(e < 12));
  }
});
