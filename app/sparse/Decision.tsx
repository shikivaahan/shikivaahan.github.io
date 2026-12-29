"use client";
import { useState } from "react";
import counts from "./counts.json";
export default function Decision() {
  const [model, setModel] = useState<keyof typeof counts>("qwen3-8b");
  const [threshold, setThreshold] = useState(90);
  let solved = 0,
    missing = 0,
    good = 0,
    bad = 0,
    malformed = 0;
  for (const [score, status, n] of counts[model] as [
    number | null,
    string,
    number,
  ][]) {
    if (status === "solved") solved += n;
    if (score === null) {
      missing += n;
      continue;
    }
    if (score < threshold / 100) continue;
    if (status === "solved") good += n;
    else if (status === "malformed") malformed += n;
    else bad += n;
  }
  const chosen = good + bad + malformed;
  return (
    <figure>
      <label>
        Recorded model{" "}
        <select
          value={model}
          onChange={(e) => setModel(e.target.value as keyof typeof counts)}
        >
          {Object.keys(counts).map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </label>
      <label className="mt-5 block">
        Return an answer at or above {threshold}% confidence
        <input
          type="range"
          min="0"
          max="100"
          value={threshold}
          onChange={(e) => setThreshold(e.target.valueAsNumber)}
        />
      </label>
      <div aria-live="polite">
        {[
          [good, bad, malformed],
          [solved, 0, 0],
        ].map(([yes, no, broken], i) => (
          <div key={i} className="my-4">
            <strong>{i ? "Lean decision" : "Confidence decision"}</strong>
            <div
              aria-hidden
              className="flex h-4 my-2 bg-slate-300 rounded-sm overflow-hidden"
            >
              <div style={{ width: `${yes / 2}%`, background: "#214eb0" }} />
              <div style={{ width: `${no / 2}%`, background: "#a24421" }} />
              <div style={{ width: `${broken / 2}%`, background: "#482554" }} />
            </div>
            {yes} solved · {no} rejected grids · {broken} malformed ·{" "}
            {200 - yes - no - broken} withheld
          </div>
        ))}
        Threshold selects {chosen}/200. Failure among selections:{" "}
        {chosen
          ? `${((100 * (bad + malformed)) / chosen).toFixed(1)}%`
          : "undefined (no selections)"}
        . Missing scores: {missing}.
      </div>
      <figcaption>
        H3 records only. Segments follow the counts from left to right. A
        missing score always abstains. Selection uses the score alone, even for
        malformed output. Lean accepts only solved rows.
      </figcaption>
    </figure>
  );
}
