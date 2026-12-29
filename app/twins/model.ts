export type Journey = readonly [number, number, number, number];
export type Slot = 0 | 1 | 2 | 3;

export function east([x0, , x1]: Journey) {
  return x1 - x0;
}

export function translate([x0, y0, x1, y1]: Journey, north: number): Journey {
  return [x0, y0 + north, x1, y1 + north];
}

// One exported function d, no imports, memory or additional locals.
export function compile(slot: Slot) {
  const binary = new Uint8Array([
    0, 97, 115, 109, 1, 0, 0, 0,
    1, 9, 1, 0x60, 4, 0x7f, 0x7f, 0x7f, 0x7f, 1, 0x7f, // (i32 × 4) → i32
    3, 2, 1, 0,
    7, 5, 1, 1, 100, 0, 0, // export d
    10, 9, 1, 7, 0,
    0x20, slot, 0x20, 0, 0x6b, 0x0b, // local.get k; local.get 0; i32.sub; end
  ]);
  const instance = new WebAssembly.Instance(new WebAssembly.Module(binary));
  return instance.exports.d as (...journey: Journey) => number;
}
