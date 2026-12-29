"use client";

import { useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { trace, vertices } from "./trace";

const runs = [trace(false, false), trace(true, false), trace(true, true)];
const points = { S: [34, 51], A: [190, 51], B: [112, 177], T: [346, 51] };
const blue = "var(--blue)";
const rust = "#983c19";
const format = (n: number) => n === Infinity ? "∞" : String(n);

export default function Execution() {
  const figure = useRef<HTMLElement>(null);
  const [run, setRun] = useState(0);
  const { edges, steps } = runs[run];
  const last = steps.length - 1;
  const clock = usePlayback(figure, last * 2.2, { poster: 5 / last });
  const time = clock.progress * last;
  const index = Math.floor(time + 1e-9);
  const step = steps[index];
  const next = steps[index + 1];
  const travel = Math.max(0, (time - index - 0.4) / 0.6);
  const { best, closed, heap, popped } = step;
  const notice = step.event === "blocked" || step.event === "stale";
  const description = vertices.map(v => `${v}: ${best[v]}${closed.has(v) ? " final" : ""}`).join(", ");
  const queue = heap.map(e => `${e.cost} to ${e.node}`).join(", ") || "empty";

  return <figure ref={figure} data-animation="heap-arrivals">
    <label className="flex flex-wrap items-center justify-center gap-2">Run
      <select value={run} onChange={event => { setRun(Number(event.target.value)); clock.seek(0); }}>
        <option value={0}>Positive costs · finalise</option>
        <option value={1}>Negative edge · finalise</option>
        <option value={2}>Negative edge · reopen</option>
      </select>
    </label>
    <svg viewBox="0 0 380 297" className="mx-auto w-full max-w-[32rem]" role="img"
      aria-label={`${edges.map(e => `${e.from} to ${e.to} costs ${e.weight}`).join(". ")}. Best costs: ${description}. Heap: ${queue}.`}>
      {edges.map(edge => {
        const [x, y] = points[edge.from];
        const [u, v] = points[edge.to];
        const length = Math.hypot(u - x, v - y);
        const angle = Math.atan2(v - y, u - x) * 180 / Math.PI;
        const active = next?.edge === edge && travel > 0;
        const color = edge === step.edge ? notice ? rust : blue : "currentColor";
        return <g key={edge.from + edge.to}>
          <g transform={`translate(${x} ${y}) rotate(${angle})`}>
            <path d={`M30 0H${length - 32}`} stroke={color} strokeWidth={edge === step.edge ? 3 : 1.5} />
            <path d={`M${length - 30} 0l-11 -5v10Z`} fill={color} />
            {active && <circle cx={30 + travel * (length - 60)} r="6" fill={next.event === "blocked" ? rust : blue} />}
          </g>
          <text x={(x + u) / 2 + (y === v ? 0 : y < v ? -19 : 21)} y={(y + v) / 2 + (y === v ? -10 : 7)}
            fontSize="18" textAnchor="middle" fill={edge.weight < 0 ? rust : color}>{String(edge.weight).replace("-", "−")}</text>
        </g>;
      })}
      {vertices.map(node => {
        const [x, y] = points[node];
        const selected = popped?.node === node || step.edge?.to === node;
        const color = selected ? notice ? rust : blue : "currentColor";
        return <g transform={`translate(${x} ${y})`} key={node} textAnchor="middle" fill={color}>
          <circle r="29" fill="none" stroke={color} strokeWidth={selected ? 3 : 1.5} />
          {closed.has(node) && <circle r="24" fill="none" stroke={color} />}
          <text y="-4" fontSize="15">{node}</text>
          <text y="16" fontSize="19" fontWeight="600">{format(best[node])}</text>
        </g>;
      })}
      <g fontSize="17" fill="currentColor">
        <text x="238" y="155">Best cost to T</text>
        <text x="238" y="190" fontSize="31" fill={notice && step.event === "blocked" ? rust : blue}>{format(best.T)}</text>
        <path d="M0 222H380" stroke="var(--line)" />
        <text x="5" y="247">Popped</text><text x="157" y="247">Heap · minimum first</text>
        {!heap.length && <text x="157" y="279">Empty</text>}
        {popped && <text x="5" y="279" opacity={next?.popped ? Math.max(0, 1 - travel * 3) : 1} fill={notice ? rust : blue}>({popped.cost}, {popped.node})</text>}
        {heap.map(({ cost, node }, i) => {
          const stale = cost > best[node];
          const x = 157 + 108 * i - (next?.popped ? travel * (i ? 108 : 152) : 0);
          return <g key={node + cost} transform={`translate(${x} 279)`} fill={stale ? rust : blue}>
            <text>({cost}, {node})</text>
            {stale && <path d="M-2 -5h59" stroke={rust} strokeWidth="2" />}
          </g>;
        })}
      </g>
    </svg>
    <output className="block min-h-[4.5em] text-center font-medium" aria-live={clock.playing ? "off" : "polite"}>
      {step.message} {index === last && `Finished with T = ${best.T}.`}
    </output>
    <div className="flex flex-wrap items-center justify-center gap-x-4">
      <button type="button" className="min-w-20 bg-[var(--blue)] px-3 text-white hover:underline" onClick={clock.playing ? clock.pause : clock.play}>
        {clock.playing ? "Pause" : index === last ? "Replay" : "Play"}
      </button>
      <button type="button" className="enabled:hover:underline disabled:opacity-50" disabled={!index} onClick={() => clock.seek((index - 1) / last)}>Back</button>
      <button type="button" className="enabled:hover:underline disabled:opacity-50" disabled={index === last} onClick={() => clock.seek((index + 1) / last)}>Next</button>
      <span>{index} / {last}</span>
    </div>
    <input type="range" min={0} max={last} value={index} aria-label="Heap operation" onChange={e => clock.seek(e.target.valueAsNumber / last)} />
    <figcaption>Each circle shows a vertex and its best known cost from S. A second ring means the program has made that cost final. A crossed-out pair still occupies a heap slot. Play starts the opening example from the beginning; Next continues from the displayed step.</figcaption>
  </figure>;
}
