import test from "node:test";
import assert from "node:assert/strict";
import { distance, tail, work, factor, pressure } from "../app/models.ts";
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
test("ideal mirror projection, including edge-on and optimum", () => {
  for (let a = -90; a <= 90; a++) {
    const t = (a * Math.PI) / 180;
    near(work(a), -(Math.cos(t) ** 2) * Math.sin(t));
  }
  near(work((-Math.asin(1 / Math.sqrt(3)) * 180) / Math.PI), 2 / Math.sqrt(27));
});
test("highest mode follows explicit stencil", () => {
  for (const n of [10, 20, 40, 80, 160])
    for (const s of [0.4, 0.5, 0.625]) {
      const initial = Array.from({ length: n + 1 }, (_, i) =>
        i === n ? 0 : Math.sin(((n - 1) * Math.PI * i) / n),
      );
      let u = initial;
      for (let k = 0; k <= 8; k++) {
        u.forEach((v, i) => near(v, initial[i] * factor(n, s) ** k));
        u = u.map((v, i) =>
          i && i < n ? v + s * (u[i - 1] + u[i + 1] - 2 * v) : 0,
        );
      }
    }
});
test("pressure uncertainty corners", () => {
  for (const [d, lo, hi] of [
    [-1, -12, 4],
    [131, 484, 530],
  ]) {
    const p = [29, 30, 31].flatMap((a) =>
      [d - 2, d + 2].map((x) => pressure(x, a)),
    );
    assert.deepEqual(
      [Math.round(Math.min(...p)), Math.round(Math.max(...p))],
      [lo, hi],
    );
  }
  near(pressure(-1, 30), -3.870045);
});
