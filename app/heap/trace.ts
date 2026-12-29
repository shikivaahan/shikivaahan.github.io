export const vertices = ["S", "A", "B", "T"] as const;
type Vertex = typeof vertices[number];
type Entry = { node: Vertex; cost: number };
type Edge = { from: Vertex; to: Vertex; weight: number };
type Step = {
  best: Record<Vertex, number>;
  closed: Set<Vertex>;
  heap: Entry[];
  message: string;
  event: "start" | "pop" | "stale" | "push" | "blocked";
  edge?: Edge;
  popped?: Entry;
};

export function trace(negative: boolean, reopen: boolean) {
  const edges: Edge[] = [
    { from: "S", to: "A", weight: negative ? 2 : 10 },
    { from: "S", to: "B", weight: negative ? 5 : 2 },
    { from: "B", to: "A", weight: negative ? -4 : 3 },
    { from: "A", to: "T", weight: 1 },
  ];
  const heap: Entry[] = [{ node: "S", cost: 0 }];
  const best = { S: 0, A: Infinity, B: Infinity, T: Infinity };
  const closed = new Set<Vertex>();
  const steps: Step[] = [];
  function record(event: Step["event"], message: string, edge?: Edge, popped?: Entry) {
    steps.push({ best: { ...best }, closed: new Set(closed), heap: [...heap], message, event, edge, popped });
  }
  record("start", "Only S has a known cost. Put (0, S) in the heap.");
  while (heap.length) {
    const entry = heap.shift()!;
    const { node, cost } = entry;
    if (cost > best[node]) {
      record("stale", `Discard (${cost}, ${node}). The table already has ${best[node]} for ${node}. Skip its outgoing edge.`, undefined, entry);
      continue;
    }
    if (!reopen) closed.add(node);
    record("pop", `Pop (${cost}, ${node}). ${reopen ? "Allow later improvements." : `Mark ${node} final.`}`, undefined, entry);
    for (const edge of edges) {
      if (edge.from !== node) continue;
      const { to, weight } = edge;
      const candidate = cost + weight;
      if (candidate >= best[to]) continue;
      const sum = `${cost} ${weight < 0 ? "−" : "+"} ${Math.abs(weight)} = ${candidate}`;
      if (closed.has(to)) {
        record("blocked", `${sum}. This beats ${best[to]}, but ${to} is final. The saving never reaches T.`, edge);
        continue;
      }
      best[to] = candidate;
      heap.push({ node: to, cost: candidate });
      // These graphs need only a root and one child. Sift up one level at most.
      if (heap.length === 2 && heap[1].cost < heap[0].cost) [heap[0], heap[1]] = [heap[1], heap[0]];
      record("push", `${sum}. Push (${candidate}, ${to}).${heap.some(e => e.node === to && e.cost > candidate) ? ` Leave the old entry for ${to} in place.` : ""}`, edge);
    }
  }
  return { edges, steps };
}
