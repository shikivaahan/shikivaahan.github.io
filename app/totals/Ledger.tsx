"use client";

import { useState } from "react";
import { costs, interval } from "./model";

function money(pence: number) {
  return `£${(pence / 100).toFixed(2)}`;
}

function Day({ label, cost }: { label: string; cost: number }) {
  return (
    <div className="my-4">
      <div className="flex flex-wrap justify-between gap-x-4">
        <strong>{label}</strong>
        <span>Cost {money(cost)}</span>
        <span className="text-(--blue)">Left {money(5000 - cost)}</span>
      </div>
      <div aria-hidden="true" className="mt-1 h-5 bg-(--blue)">
        <div className="h-full bg-[#a24421]" style={{ width: `${cost / 50}%` }} />
      </div>
    </div>
  );
}

const runs = [
  { count: 5, bill: 2000 },
  { count: 6, bill: 1800 },
  { count: 10, bill: 1000 },
];

export default function Ledger() {
  const [c, setC] = useState(300);
  const [choice, setChoice] = useState(-1);
  const { d, tuesday, friday, months } = costs(c);
  const run = runs[choice];
  const bounds = run && interval(run.count, run.bill, 100);
  return (
    <figure>
      <label className="block">
        <span className="flex justify-between font-semibold">
          <span>Cost of C: {money(c)}</span>
          <span>Cost of D: {money(d)}</span>
        </span>
        <input type="range" min={0} max={400} step={10} value={c}
          aria-label="Proposed cost of one C" aria-valuetext={money(c)}
          onChange={e => setC(e.target.valueAsNumber)} />
      </label>
      <Day label="Tuesday · 10 C" cost={tuesday} />
      <Day label="Friday · 10 D" cost={friday} />
      <div className="flex flex-wrap justify-between gap-x-3 border-y border-(--line) py-3">
        <strong>Monthly bills</strong>
        {months.map((amount, i) => <span key={i}>£{amount / 100}</span>)}
      </div>
      <label className="my-3 flex flex-wrap items-center gap-x-4 gap-y-1">
        Cost one extra run
        <select value={choice} onChange={e => setChoice(Number(e.target.value))}>
          <option value={-1}>No extra reading</option>
          {runs.map(({ count }, i) => <option key={count} value={i}>{count} C and {10 - count} D</option>)}
        </select>
      </label>
      <div aria-live="polite">
        {bounds ? <>
          <p>Measured {money(run.bill)} ± £1. This split predicts {money(c * run.count + d * (10 - run.count))}.</p>
          <p><strong>{bounds[0] <= c && c <= bounds[1] ? "Fits." : "Ruled out."}</strong> C can cost {money(bounds[0])} to {money(bounds[1])}.</p>
        </> : <p>All splits fit. C can cost £0 to £4.</p>}
      </div>
      <figcaption>Each strip is £50 of sales. Brown pays for materials. Blue is the contribution left over. Move the split in 10p steps, then choose a batch to measure. The extra readings are synthetic, all from the same underlying rates.</figcaption>
    </figure>
  );
}
