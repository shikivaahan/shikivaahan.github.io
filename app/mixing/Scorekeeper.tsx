"use client";

import { useState } from "react";
import { alternating, separate, shared } from "./games";

const x = (r: number) => 34 + r * 258;
const y = (gain: number) => 86 - gain * 36;
const curve = Array.from({ length: 101 }, (_, i) => {
  const r = i / 100;
  return `${x(r)},${y(shared(r).gain)}`;
}).join(" ");
const straight = `M34 ${y(separate(0).gain)} L292 ${y(separate(1).gain)}`;

function signed(value: number) {
  return (value > 0 ? "+" : "−") + Math.abs(value).toFixed(3);
}

export default function Scorekeeper() {
  const [percent, setPercent] = useState(50);
  const [rule, setRule] = useState("shared");
  const strict = rule === "strict";
  const r = strict ? .5 : percent / 100;
  const result = strict ? alternating : rule === "shared" ? shared(r) : separate(r);
  const { beforeB, gain } = result;
  return (
    <figure>
      <label className="flex flex-wrap items-center gap-x-3 gap-y-1">Rule
        <select value={rule} onChange={event => setRule(event.target.value)}>
          <option value="shared">Random, one score</option>
          <option value="separate">Random, two scores</option>
          <option value="strict">ABAB, one score</option>
        </select>
      </label>
      <label className="block mt-3">
        {strict ? "A and B take turns" : `Chance of choosing A: ${percent}%`}
        <input type="range" min="0" max="100" value={strict ? 50 : percent} disabled={strict}
          aria-valuetext={`${strict ? 50 : percent}%`} onChange={e => setPercent(e.target.valueAsNumber)} />
      </label>
      <div aria-live="polite" className="font-semibold">Mean gain per 100 turns: {signed(gain)} points</div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,17rem),1fr))] items-center gap-5 mt-3">
        <svg viewBox="0 0 310 190" className="w-full max-w-[25rem] mx-auto" role="img"
          aria-label="With random choice, one score gives a positive gain near a half share of A. Two scores always lose. Strict alternation also loses.">
          <g fontSize="13" fill="currentColor">
            {[-1, 0, 1, 2].map(tick => <g key={tick}>
              <path d={`M34 ${y(tick)}H292`} stroke="currentColor" opacity={tick ? .14 : .65} />
              <text x="26" y={y(tick) + 4} textAnchor="end">{tick > 0 ? "+" : ""}{tick}</text>
            </g>)}
            <text x="34" y="148">All B</text>
            <text x="163" y="148" textAnchor="middle">Half A</text>
            <text x="292" y="148" textAnchor="end">All A</text>
            <g fill="none" strokeWidth="2.5">
              <polyline points={curve} stroke="var(--blue)" />
              <path d={straight} stroke="currentColor" strokeDasharray="5 3" />
              <path d="M34 174h23" stroke="var(--blue)" />
              <path d="M169 174h23" stroke="currentColor" strokeDasharray="5 3" />
            </g>
            <text x="63" y="178">One score</text>
            <text x="198" y="178">Two scores</text>
            <path d={`M${x(r)} 14V126`} stroke="currentColor" strokeDasharray="2 3" />
            <circle cx={x(r)} cy={y(gain)} r="5" stroke="var(--wash)" strokeWidth="1.5" />
          </g>
        </svg>
        <div>
          <strong>Remainder before B</strong>
          {r === 1 ? <p>No B turns at this setting.</p> : beforeB.map((fraction, i) => (
            <div key={i} className="grid grid-cols-[1ch_1fr_7ch] gap-3 items-center mt-3">
              <span>{i}</span>
              <div className="relative h-4 bg-(--line)">
                <div className="h-full bg-(--blue)" style={{ width: `${200 * fraction}%` }} />
                <div className="absolute -inset-y-1 border-l-2 border-current" style={{ left: `${200 * separate(0).beforeB[i]}%` }} />
              </div>
              <span className="text-right">{(100 * fraction).toFixed(2)}%</span>
            </div>
          ))}
          <div className="mt-3 text-sm">Bars run from 0 to 50%. Marks show B alone.</div>
        </div>
      </div>
      <figcaption>The dot shows the chosen rule. Both lines use a fresh random choice each turn. ABAB fixes the share of A at half but follows neither line. All figures are long-run averages calculated from the coin probabilities.</figcaption>
    </figure>
  );
}
