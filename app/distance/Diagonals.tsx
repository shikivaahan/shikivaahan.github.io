"use client";

import { useState } from "react";
import { measure, type Rule } from "./measure";

const blue = "var(--blue)", rust = "#9c411e";
const format = (n: number) => Number(n.toFixed(3));

function Strip({ label, values, color }: { label: string; values: number[]; color: string }) {
  const sum = values.reduce((a, b) => a + b);
  return (
    <div style={{ color }}>
      <div className="flex flex-wrap justify-between gap-x-2">
        <strong>{label}</strong>
        <span>{values.map(format).join(" + ")} {Number.isInteger(sum * 2) ? "=" : "≈"} {format(sum)}</span>
      </div>
      <div className="mt-1 flex h-4 bg-current/5">
        {values.map((value, i) => (
          <span key={i} className="border-r border-[var(--wash)] bg-current" style={{ width: `${value * 10}%` }} />
        ))}
      </div>
    </div>
  );
}

export default function Diagonals() {
  const [rule, setRule] = useState<Rule>("octagon");
  const [shift, setShift] = useState(0);
  const { sides, diagonals } = measure(rule, shift);
  const left = 96 - 55 * shift, top = 96 + 55 * shift;
  return (
    <figure>
      <div className="flex flex-wrap justify-center gap-x-5" role="group" aria-label="Length rule">
        {([1, 2, 4, "octagon"] as const).map(value => (
          <label key={value} className="flex min-h-11 cursor-pointer items-center gap-2">
            <input type="radio" name="distance-rule" checked={value === rule} onChange={() => setRule(value)} />
            {value === "octagon" ? "Octagon" : `p = ${value}`}
          </label>
        ))}
      </div>
      <svg viewBox="0 0 302 178" className="mx-auto w-full max-w-96" role="img"
        aria-label={`Sides u = (1, 0) and v = (${shift}, 1). Diagonals from zero to u plus v and from v to u.`}>
        <path d={`M${left} 143h110L${top + 110} 33h-110Z`} stroke={blue} strokeWidth="3" fill="none" />
        <path d={`M${left} 143L${top + 110} 33M${top} 33L${left + 110} 143`} stroke={rust} strokeWidth="2.5" />
        <g fill="currentColor" fontSize="16" textAnchor="middle">
          <text x={left} y="165">0</text><text x={left + 110} y="165">u</text>
          <text x={top} y="22">v</text><text x={top + 110} y="22">u + v</text>
        </g>
      </svg>
      <label className="mx-auto flex min-h-11 w-fit cursor-pointer items-center gap-2 font-medium">
        <input type="checkbox" checked={shift === 1} onChange={e => setShift(e.target.checked ? 1 : 0)} />
        Move the top edge one unit right
      </label>
      <div className="mt-3 grid gap-3" aria-live="polite" aria-atomic="true">
        <Strip label="Four sides²" values={sides} color={blue} />
        <Strip label="Two diagonals²" values={diagonals} color={rust} />
      </div>
      <figcaption>Each strip adds squared lengths, one segment per line in the drawing. Both scales run from 0 to 10. The drawing shows coordinates only. Change the ruler and the points stay put.</figcaption>
    </figure>
  );
}
