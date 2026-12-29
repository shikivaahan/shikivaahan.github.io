export const workers = ["A", "B"] as const;
type Worker = typeof workers[number];
export type Mode = "split" | "mixed" | "combined";

type State = {
  count: number;
  writes: number;
  A: null | number | "done";
  B: null | number | "done";
};

type Step = State & { worker: Worker; action: string };
type Branch = {
  trace: Step[];
  next: Partial<Record<Worker, Branch>>;
  endings: { order: string; count: number }[];
};

function advance(state: State, worker: Worker, mode: Mode): Step {
  const saved = state[worker];
  const combined = mode === "combined" || (mode === "mixed" && worker === "B");
  if (saved === null && !combined) {
    return { ...state, worker, action: `read ${state.count}`, [worker]: state.count };
  }
  const count = (typeof saved === "number" ? saved : state.count) + 1;
  return {
    ...state, worker, action: combined ? "add 1" : `write ${count}`,
    [worker]: "done", count, writes: state.writes + 1,
  };
}

export function schedules(mode: Mode): Branch {
  function visit(state: State, trace: Step[], order: string): Branch {
    const branch: Branch = { trace, next: {}, endings: [] };
    if (state.writes === 2) {
      branch.endings.push({ order, count: state.count });
    } else {
      for (const worker of workers) {
        if (state[worker] === "done") continue;
        const step = advance(state, worker, mode);
        const child = visit(step, [...trace, step], order + worker);
        branch.next[worker] = child;
        branch.endings.push(...child.endings);
      }
    }
    return branch;
  }
  return visit({ A: null, B: null, count: 0, writes: 0 }, [], "");
}
