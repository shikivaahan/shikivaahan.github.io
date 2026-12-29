export const release = Math.PI / 3;

export function field(x: number, time: number, frozen: boolean) {
  const phase = frozen ? x : x - time;
  return { u: 1, v: Math.sin(phase), omega: Math.cos(phase) };
}

export function tracer(time: number, frozen: boolean) {
  const x = release + time;
  const y = frozen ? Math.cos(release) - Math.cos(x) : time * Math.sin(release);
  return { x, y, omega: field(x, time, frozen).omega };
}
