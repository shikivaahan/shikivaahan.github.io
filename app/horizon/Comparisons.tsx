"use client";

import { useState } from "react";
import { comparisons, horizons } from "./audit";

const blue = "var(--blue)", rust = "#a24421";
const steps = ["1 s", "½ s", "¼ s"];

export function Crossed() {
  const [grid, setGrid] = useState(1);
  const [rotation, setRotation] = useState(false);
  const { coarse, fine, original, moved } = comparisons(grid);
  function label(pair: typeof fine) {
    const value = rotation ? pair.angle : pair.position;
    const unit = rotation ? "rad" : "m";
    return value < 1e-6 ? `${(value * 1e9).toPrecision(3)} n${unit}` : `${value.toPrecision(3)} ${unit}`;
  }
  return (
    <figure>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <label>Compare{" "}
          <select value={rotation ? "angle" : "position"} onChange={(event) => setRotation(event.target.value === "angle")}>
            <option value="position">Position</option><option value="angle">Orientation</option>
          </select>
        </label>
        <label>RK4 steps{" "}
          <select value={grid} onChange={(event) => setGrid(+event.target.value)}>
            <option value={0}>1 s and ½ s</option><option value={1}>½ s and ¼ s</option>
          </select>
        </label>
      </div>
      <svg className="mx-auto my-3 w-full max-w-[30rem]" viewBox="0 0 336 222" role="img"
        aria-label={`Six-hour separation for a 30 micrometre Sun shift: ${label(coarse)} at ${steps[grid]}, ${label(fine)} at ${steps[grid + 1]}. Changing step only: ${label(original)} with the original Sun and ${label(moved)} with the shifted Sun.`}>
        <g textAnchor="middle" fontSize="15" fill="currentColor">
          <text x="69" y="21">Original Sun</text><text x="267" y="21">Sun +30 µm</text>
          <path d="M69 58H115M221 58H267M69 184H115M221 184H267" stroke={blue} strokeWidth="2" />
          <path d="M69 58V103M69 139V184M267 58V103M267 139V184" stroke={rust} strokeWidth="2" strokeDasharray="5 3" />
          {[58, 184].map((y, i) => (
            <g key={y}>
              <circle cx="69" cy={y} r="6" /><circle cx="267" cy={y} r="6" />
              <text x="168" y={y + 5} fill={blue} fontWeight="600">{label(i ? fine : coarse)}</text>
              <text x="168" y={y + 27} fontSize="14">{steps[grid + i]} steps</text>
            </g>
          ))}
          <text x="69" y="126" fill={rust} fontWeight="600">{label(original)}</text>
          <text x="267" y="126" fill={rust} fontWeight="600">{label(moved)}</text>
        </g>
      </svg>
      <p>Across a row I move the Sun. Down a column I halve the step. Even with the shifted Sun, halving the step changes the answer by <strong>{label(moved)}</strong>.</p>
      <figcaption>
        Each dot is a separate six-hour calculation. Lines show which two answers I subtract, not distances to scale.
        The prefix n means a billionth. Calculated from the{" "}
        <a href="https://github.com/shikivaahan/leo-dynamics/blob/e070382f1560df6fbdb1842bf7ae80dc626f42f9/docs/numerical-audit/evidence/post-remediation-study.json">recorded final states</a>.
      </figcaption>
    </figure>
  );
}

const names = { stress: "Off-centre stress case", box: "Spinning box", sail: "Provisional sail" };
const fmt = (n: number) => Number(n.toPrecision(3)).toLocaleString("en-US", { maximumFractionDigits: 9 });

export function Allowance() {
  const [id, setId] = useState<keyof typeof names>("stress");
  const rows = horizons(id);
  return (
    <figure>
      <label className="flex flex-wrap items-center gap-2">Spacecraft
        <select value={id} onChange={(event) => setId(event.target.value as keyof typeof names)}>
          {Object.entries(names).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select>
      </label>
      <div className="mt-5 grid grid-cols-[3ch_1fr] items-center gap-x-4">
        <div />
        <div className="grid grid-cols-3 text-[var(--muted)]">
          <span>Below</span><strong className="text-center">Limit</strong><span className="text-right">Above</span>
        </div>
        {rows.map(({ hours, position, degrees }) => (
          <div key={hours} className="contents">
            <b>{hours}h</b>
            <div className="relative border-t border-[var(--line)] py-2">
              <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-[var(--muted)]" />
              {[position / 0.1, degrees / 0.01].map((ratio, i) => (
                <div key={i} className="relative my-1 h-6" style={{ color: ratio > 1 ? rust : blue }}>
                  <span className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 bg-current"
                    style={{ left: `${50 + 10 * Math.log10(ratio)}%`, borderRadius: i ? 0 : "50%" }} />
                  <span className="absolute whitespace-nowrap bg-[var(--wash)] px-1"
                    style={ratio <= 1 ? { left: `calc(${50 + 10 * Math.log10(ratio)}% + 7px)` } :
                      { right: `calc(${50 - 10 * Math.log10(ratio)}% + 7px)` }}>
                    <span className="sr-only">{i ? "Orientation" : "Position"} {ratio <= 1 ? "within" : "above"} limit: </span>
                    {i ? `${fmt(degrees)}°` : position < 1 ? `${fmt(position * 1000)} mm` : `${fmt(position)} m`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="border-t border-[var(--line)] pt-3">
        Within allowance through <strong>{rows.filter(r => r.position <= 0.1).at(-1)?.hours} h</strong> for position and <strong>{rows.filter(r => r.degrees <= 0.01).at(-1)?.hours} h</strong> for orientation.
      </p>
      <figcaption>
        Circles: position margin against 100 mm. Squares: orientation margin against 0.01°.
        The dashed line is each allowance. Moving a tenth of the width to the right multiplies the ratio by ten.
        Values are twice the worst sampled spread so far, from the{" "}
        <a href="https://github.com/shikivaahan/leo-dynamics/blob/e070382f1560df6fbdb1842bf7ae80dc626f42f9/docs/numerical-audit/SENSITIVITY.md">nominal audit runs</a>. No interpolation between checks.
      </figcaption>
    </figure>
  );
}
