"use client";

import { useState } from "react";
import { derivativeTrace } from "./trace";

// All displayed operands are dyadic. Only the final division may need rounding.
function show(v: number) {
  for (let q = 1; q <= 4096; q *= 2) {
    if (Number.isInteger(q * v)) return (String(q * v) + (q === 1 ? "" : "/" + q)).replace("-", "−");
  }
  return v.toFixed(4).replace("-", "−");
}

export default function Trace() {
  const [z, setZ] = useState(0.5);
  const [shared, setShared] = useState(true);
  const trace = derivativeTrace(z, shared);
  const slot = shared ? 1 : 2;
  const rows = [
    { name: "Start", values: [trace.polynomial, z, null], active: -1 },
    { name: "Store d", values: [trace.polynomial, trace.reload, trace.numerator], active: slot },
    { name: "Read z", values: [trace.polynomial, trace.reload, trace.numerator], active: 1 },
    { name: "Store d", values: [trace.polynomial, trace.returnedZ, trace.result], active: slot },
  ];
  return (
    <figure>
      <div className="flex flex-wrap gap-4">
        <label className="grid gap-1">
          Initial z
          <select value={z} onChange={event => setZ(+event.target.value)}>
            {[-0.5, -0.25, 0, 0.25, 0.5].map(v => <option key={v} value={v}>{show(v)}</option>)}
          </select>
        </label>
        <label className="grid gap-1">
          Where to write d
          <select value={shared ? "same" : "apart"} onChange={event => setShared(event.target.value === "same")}>
            <option value="same">In the cell for z</option>
            <option value="apart">In a separate cell</option>
          </select>
        </label>
      </div>
      <div className="mx-auto max-w-[31rem] mt-5 text-center" aria-hidden="true">
        <div className="grid grid-cols-4 gap-x-1 font-semibold mb-1">
          <span className="text-left font-normal text-(--muted)">Cell</span>
          <span>P₂</span><span>{shared ? "z and d" : "z"}</span>
          <span className={shared ? "text-(--muted) font-normal" : ""}>{shared ? "Unused" : "d"}</span>
        </div>
        {rows.map(({ name, values, active }, index) => (
          <div key={index} className="grid grid-cols-4 gap-x-1 items-center">
            <span className="text-left">{name}</span>
            {values.map((value, column) => {
              const unused = shared && column === 2;
              const highlight = column === active;
              return (
                <div key={column} className="relative my-2">
                  {!unused && index > 0 && (
                    <svg viewBox="0 0 16 16" className="absolute left-1/2 -translate-x-1/2 -top-4 w-4 h-4">
                      <path d="M8 0V15 M4 10L8 15L12 10" fill="none" strokeWidth="1.5"
                        stroke={column === 1 && index === 2 ? "var(--blue)" : "var(--muted)"} />
                    </svg>
                  )}
                  <div className={"border py-2 " + (unused ? "border-dashed border-(--line)" :
                    !highlight ? "bg-white border-(--line)" : index === 2 ?
                      "border-(--blue) text-(--blue) font-semibold bg-white" :
                      "bg-(--blue) text-white border-(--blue) font-semibold")}>
                    {unused ? " " : value === null ? "—" : show(value)}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-1" aria-live="polite" aria-atomic="true">
        <span>With P₂ = {show(trace.polynomial)}, the first store puts {show(trace.numerator)} in d.</span>
        <span>The next read of z gives <strong className="text-(--blue)">{show(trace.reload)}</strong>, so 1 − z² = {show(trace.denominator)}.</span>
        <span>Returned d {trace.result === 3 * z ? "=" : "≈"} <strong>{show(trace.result)}</strong>. The slope at entry is <strong>{show(3 * z)}</strong>.</span>
      </div>
      <figcaption>
        Each column is one memory cell during the derivative loop. Solid blue
        marks a write, the blue outline a read. Switch the destination without
        changing the arithmetic. At zero even the overlapping call gets the
        right slope. This models the two assignments above, not a new compiled run.
      </figcaption>
    </figure>
  );
}
