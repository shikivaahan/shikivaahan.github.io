// All three executors do the same ordered list of flights. One visit costs
// one unit of private work followed by one inside SPICE, exclusive of delays.
export const uniform = [2, 2, 2, 2, 2, 2, 2, 2];
export const uneven = [5, 5, 1, 1, 1, 1, 1, 1];

type Executor = 'Serial' | 'Threads' | 'Processes';
type Visit = { flight: number; begin: number; acquire: number; enter: number; end: number };

export function execute(executor: Executor, workload: number[], handoff: number) {
  const count = executor === 'Serial' ? 1 : 4;
  const chunk = workload.length / count; // Both examples divide evenly.
  const fixed = executor === 'Processes';
  const lanes = Array.from({ length: count }, (_, i) => {
    const flight = fixed ? i * chunk : i;
    return { flight, remaining: workload[flight], ready: 0, visits: [] as Visit[] };
  });
  const finishes: number[] = [];
  let next = count, elapsed = 0, wait = 0, transfers = 0;
  // Every request follows exactly one local unit. Hence the earliest ready
  // worker also requests first; reserve its turn, breaking ties by row.
  for (;;) {
    let worker = -1;
    for (let i = 0; i < count; ++i) {
      if (lanes[i].remaining && (worker < 0 || lanes[i].ready < lanes[worker].ready)) worker = i;
    }
    if (worker < 0) break;
    const lane = lanes[worker];
    const { flight, ready: begin } = lane;
    const request = begin + 1;
    const acquire = fixed ? request : Math.max(request, elapsed);
    const blocked = acquire > request;
    const enter = acquire + (blocked ? handoff : 0);
    const end = enter + 1;
    if (blocked) ++transfers;
    wait += acquire - request;
    lane.visits.push({ flight, begin, acquire, enter, end });
    lane.ready = end;
    elapsed = Math.max(elapsed, end);
    if (--lane.remaining === 0) {
      finishes[flight] = end;
      const candidate = fixed ? flight + 1 : next++;
      if (candidate < (fixed ? (worker + 1) * chunk : workload.length)) {
        lane.flight = candidate;
        lane.remaining = workload[candidate];
      }
    }
  }
  return { executor, lanes, finishes, elapsed, wait, transfers };
}

export type Run = ReturnType<typeof execute>;

export function activity(lane: Run['lanes'][number], time: number) {
  const visit = lane.visits.find(v => time < v.end);
  if (!visit) return 'Done';
  const state = time < visit.begin + 1 ? 'local' : time < visit.acquire ? 'wait' : time < visit.enter ? 'transfer' : 'SPICE';
  return `${visit.flight + 1} · ${state}`;
}
