// One unit-duration call per worker. First come, first served; ties in row order.
export function schedule(spacing: number, shared: boolean) {
  let elapsed = 0, wait = 0;
  const calls = Array.from({ length: 8 }, (_, worker) => {
    const request = worker * spacing;
    const start = shared ? Math.max(request, elapsed) : request;
    wait += start - request;
    elapsed = start + 1;
    return { request, start };
  });
  return { calls, elapsed, wait };
}
