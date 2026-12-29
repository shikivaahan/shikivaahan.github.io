"use client";

import { useState } from "react";
import { schedule } from "./queue";

export default function Clocks() {
  const [spacing, setSpacing] = useState(0.25);
  const [shared, setShared] = useState(true);
  const { calls, elapsed, wait } = schedule(spacing, shared);
  return (
    <figure>
      <div className="flex flex-wrap justify-between gap-x-4">
        <label className="flex min-h-11 cursor-pointer items-center gap-2">
          <input type="checkbox" className="size-5" checked={shared} onChange={(event) => setShared(event.target.checked)} />
          Share one SPICE lock
        </label>
        <span className="flex items-center gap-4 font-medium">
          <span className="text-[#a24421]">Waiting</span>
          <span className="text-[var(--blue)]">In SPICE</span>
        </span>
      </div>
      <div className="mt-3 grid grid-cols-[2ch_1fr] items-center gap-x-2 gap-y-1 text-sm">
        {calls.map(({ request, start }, i) => (
          <div key={i} className="contents">
            <span>{i + 1}</span>
            <div className="relative h-5 border-b border-[var(--line)]" aria-hidden="true">
              <span className="absolute top-1/2 border-t-2 border-dashed border-[#a24421]" style={{ left: `${request * 10}%`, width: `${(start - request) * 10}%` }} />
              <span className="absolute inset-y-0 w-[10%] bg-[var(--blue)]" style={{ left: `${start * 10}%` }} />
              <span className="absolute inset-y-0 border-l-2" style={{ left: `${request * 10}%` }} />
              <span className="absolute -inset-y-1 border-l border-dotted border-[var(--ink)]" style={{ left: `${elapsed * 10}%` }} />
            </div>
          </div>
        ))}
        <div />
        <div className="flex justify-between text-[var(--muted)]"><span>0</span><span>10 time units</span></div>
      </div>
      <output className="my-4 flex flex-wrap justify-between gap-x-4 font-medium">
        <span>Elapsed: {elapsed} units</span><span>Waiting: {wait} worker-units</span>
      </output>
      <label>Gap between requests <b className="float-right">{spacing} units</b>
        <input type="range" min="0" max="1.25" step="0.125" value={spacing} onChange={(event) => setSpacing(event.target.valueAsNumber)} />
      </label>
      <figcaption>
        One request per worker, in row order. Each tick starts a request; the solid block is one unit inside the library.
        Add up all the dashed lines for waiting time. The dotted finish line is the last exit.
        Uncheck the box to give each worker its own locked copy, as in separate processes.
        This is a queueing example without scheduling or startup costs, not a trace of the runs below.
      </figcaption>
    </figure>
  );
}
