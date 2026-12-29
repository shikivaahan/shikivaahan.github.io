"use client";

import { useState } from "react";
import { routes } from "./routes";

function number(value: number) {
  return String(Number(value.toFixed(4))).replace("-", "−");
}

function Arrow({ from, to, y, solid }: { from: number; to: number; y: number; solid: boolean }) {
  const direction = Math.sign(to - from);
  const tip = Math.min(7, 34 * Math.abs(to - from));
  return (
    <g transform={`translate(${150 + 34 * from} ${y}) scale(${direction} 1)`} fill="currentColor">
      <line x2={34 * Math.abs(to - from) - tip / 2} stroke="currentColor" strokeWidth="3"
        strokeDasharray={solid ? undefined : "4 3"} />
      <path transform={`translate(${34 * Math.abs(to - from)} 0)`} d={`M0 0L-${tip} -5V5Z`} />
    </g>
  );
}

export default function Routes() {
  const [x, setX] = useState(0.75);
  const [h, setH] = useState(1);
  const { via, direct, net, allowance } = routes(x, h);
  return (
    <figure>
      <div className="flex items-start flex-wrap gap-x-6 gap-y-2">
        <label className="grid gap-1 flex-auto">
          Position x = {number(x)}
          <input type="range" min="-1" max="1" step="0.0625" value={x}
            onChange={event => setX(+event.target.value)} />
        </label>
        <label className="grid gap-1">
          Error at degree two
          <select value={h} onChange={event => setH(+event.target.value)}>
            <option value={1}>Positive</option><option value={-1}>Negative</option>
          </select>
        </label>
      </div>
      <svg className="mx-auto mt-4 w-full max-w-[29rem]" viewBox="0 0 300 207"
        fontSize="13" aria-hidden="true" fill="currentColor">
        <text x="150" y="14" textAnchor="middle">Through degree three</text>
        <path d="M150 22V165" stroke="var(--muted)" strokeDasharray="2 3" />
        <circle cx="150" cy="32" r="3" />
        <Arrow from={0} to={via} y={32} solid />
        <path d={`M${150 + via * 34} 32V72`} stroke="var(--muted)" strokeDasharray="2 3" />
        <text x={via < 0 ? 290 : 10} y="57" textAnchor={via < 0 ? "end" : "start"}>Direct route</text>
        <g className="text-(--blue)">
          <Arrow from={via} to={net} y={72} solid />
          <path d={`M${150 + net * 34} 72V106H150`} stroke="currentColor" fill="none" strokeWidth="1.5" />
          <circle cx={150 + net * 34} cy="106" r="4" fill="currentColor" />
          <text x={net < 0 ? 160 : 140} y="110" textAnchor={net < 0 ? "start" : "end"} fill="currentColor">Net</text>
        </g>
        <g className="text-(--muted)">
          <Arrow from={via} to={h * allowance} y={72} solid={false} />
          <path d={`M150 153H${150 + h * allowance * 34}V72`} stroke="currentColor" strokeDasharray="4 3" fill="none" />
          <circle cx={150 + h * allowance * 34} cy="153" r="4" fill="currentColor" />
          <text x={h < 0 ? 160 : 140} y="157" textAnchor={h < 0 ? "start" : "end"} fill="currentColor">If signs agreed</text>
        </g>
        <path d="M14 172H286" stroke="var(--muted)" />
        {[-4, -2, 0, 2, 4].map(v => (
          <g key={v} transform={`translate(${150 + v * 34} 172)`}>
            <path d="M0 0V5" stroke="var(--muted)" />
            <text y="21" textAnchor="middle">{number(v)}</text>
          </g>
        ))}
      </svg>
      <div aria-live="polite" aria-atomic="true" className="text-center">
        <strong className="text-(--blue)">Net: {number(via)} {direct < 0 ? "−" : "+"} 0.75 ≈ {number(net)}</strong>
        <div>Separate allowances: {number(Math.abs(via))} + 0.75 ≈ {number(allowance)}</div>
      </div>
      <figcaption>
        In units of |h|, with no later mistakes. The blue arrow spends part of the
        first contribution going back. The dashed arrow shows what the bound must
        allow if it forgets the common source. Try changing the sign of h, then
        the sign of x. Only one of those changes reverses the result.
      </figcaption>
    </figure>
  );
}
