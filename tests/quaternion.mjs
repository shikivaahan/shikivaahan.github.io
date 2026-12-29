import { test } from "node:test";
import assert from "node:assert/strict";
import { spin } from "../app/quaternion/model.ts";

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-10, actual + " vs " + expected);
}

test("a turn closes the sail trajectory but only two close its lift", () => {
  for (let a = 0; a <= 360; a += 3) {
    const p = spin(a), next = spin(a + 360);
    near(p.x, Math.cos(a * Math.PI / 180));
    near(p.y, Math.sin(a * Math.PI / 180));
    near(p.x, next.x);
    near(p.y, next.y);
    near(p.w, -next.w);
    near(p.z, -next.z);
    near(next.separation, Math.min(a, 360 - a));
  }
  near(spin(360).chord, 2);
  near(spin(720).chord, 0);
});

test("only the pinned record jumps at either half turn", () => {
  for (const angle of [180, 540]) {
    const before = spin(angle - .01), after = spin(angle + .01);
    assert.ok(before.w * after.w + before.z * after.z > .99999);
    assert.ok(before.pinnedZ > .99999 && after.pinnedZ < -.99999);
    near(spin(angle).pinnedZ, spin(angle).z);
  }
});
