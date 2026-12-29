"use client";

import { useState } from "react";
import usage from "./usage.json";

const format = new Intl.NumberFormat("en-US");

// Each anonymous row starts with the two single-call baselines. All
// remaining calls belong to the step protocol, including rejected moves.
function totals(tasks: typeof usage) {
  const sums = ["Direct answer", "Short explanation", "Checked steps"].map(
    (label) => ({ label, calls: 0, input: 0, output: 0 }),
  );
  for (const task of tasks) {
    task.forEach(([input, output], i) => {
      const sum = sums[Math.min(i, 2)];
      sum.calls++;
      sum.input += input;
      sum.output += output;
    });
  }
  return sums;
}

const cases = [
  { label: "Yara · three rules", rows: totals([usage[7]]) },
  { label: "Jack and Kate · one comparison", rows: totals([usage[37]]) },
  { label: "All 50 questions", rows: totals(usage) },
];

export default function Receipts() {
  const [index, setIndex] = useState(0);
  const [includeInput, setIncludeInput] = useState(true);
  const { rows } = cases[index];
  const size = (row: (typeof rows)[number]) =>
    row.output + (includeInput ? row.input : 0);
  const max = Math.max(...rows.map(size));

  return (
    <figure>
      <label>
        <strong className="block mb-1">Question set</strong>
        <select value={index} onChange={(e) => setIndex(Number(e.target.value))}>
          {cases.map(({ label }, i) => (
            <option key={label} value={i}>{label}</option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2 min-h-11 cursor-pointer mt-1">
        <input
          type="checkbox"
          className="shrink-0"
          style={{ width: 20, height: 20 }}
          checked={includeInput}
          onChange={(e) => setIncludeInput(e.target.checked)}
        />
        Count input tokens too
      </label>
      <div aria-live="polite" aria-atomic="true">
        {rows.map((row) => (
          <div key={row.label} className="mt-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <strong>{row.label}</strong>
              <span>{format.format(size(row))} tokens</span>
            </div>
            <div aria-hidden="true" className="flex h-4 my-1.5 rounded-sm overflow-hidden bg-slate-300">
              {includeInput && (
                <div style={{ width: `${100 * row.input / max}%`, background: "var(--blue)" }} />
              )}
              <div style={{ width: `${100 * row.output / max}%`, background: "#a24421" }} />
            </div>
            <div className="text-[13px]">
              {row.calls} {row.calls === 1 ? "call" : "calls"} ·{" "}
              {includeInput && <span className="text-(--blue)">{format.format(row.input)} in + </span>}
              <span className="text-[#923a1a]">{format.format(row.output)} out</span>
            </div>
          </div>
        ))}
      </div>
      <figcaption>
        Recorded token counts, June 19, 2026. Each view scales to its largest
        total. Blue counts what I sent, rust what the model sent back.
        Changing the view does not rerun the model.
      </figcaption>
    </figure>
  );
}
