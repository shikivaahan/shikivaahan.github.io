import test from 'node:test';
import assert from 'node:assert/strict';
import { trace } from '../app/optics/model.ts';

function close(a, b) {
  assert.ok(Math.abs(a - b) < 1e-12, `${a} differs from ${b}`);
}

test('ramp translates the interior; opposite shoulders spread and crowd the same incident width', () => {
  const { bands, heights, centre } = trace('Ramp', 0.4, true);
  close(heights.at(-1), 2.8);
  close(centre.screen, 0.4);
  close(centre.transmission, 0.9);
  close(bands[1].intensity, 5 / 7);
  close(bands[2].intensity, 1);
  close(bands[3].intensity, 5 / 3);
  close(bands[3].left, 3.4);
});

test('bump peaks where the angle vanishes, but nearby rays concentrate', () => {
  const { heights, centre, bands, boundaries } = trace('Bump', 0.4, true);
  close(heights.at(-1), 0);
  close(Math.max(...heights), 0.8);
  close(centre.transmission, 0.5);
  close(boundaries[2].transmission, 0.9);
  close(boundaries[3].transmission, 0.1);
  close(bands[2].intensity, 1.25);
});

test('horizontal edge rejects every tilt; neither sign loses flux or folds the shadow', () => {
  for (const profile of ['Ramp', 'Bump']) for (const strength of [-0.4, 0, 0.4]) {
    const { rays, bands } = trace(profile, strength, false);
    for (const ray of rays) close(ray.transmission, 0.5);
    let light = 0;
    for (const band of bands) {
      assert.ok(band.right > band.left);
      light += band.intensity * (band.right - band.left);
    }
    close(light, 12);
  }
});
