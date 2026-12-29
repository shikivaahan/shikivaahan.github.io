"use client";
import { useState } from "react";
import { rates } from "./branches";
import { profile } from "./rod";

const stepSize = 0.07;

function Rod({ n, w, ratio, limit }: {
  n: number;
  w: number;
  ratio: number;
  limit: number;
}) {
  const [steps, setSteps] = useState(8);
  const reference = profile(n, 1 / 3, stepSize, steps);
  const chosen = w === 1 / 3 && ratio === 1
    ? reference
    : profile(n, w, stepSize * ratio, steps);
  const low = Math.min(0, ...chosen, ...reference);
  const high = Math.max(1.05, ...chosen, ...reference);
  const y = (v: number) => 126 - (110 * (v - low)) / (high - low);
  const trace = (values: Float64Array) =>
    Array.from(values, (v, i) => `${42 + (148 * i) / n},${y(v)}`).join(" ");
  const multiplier = 1 - (2 * stepSize) / limit;
  return (
    <div className="mt-5 grid gap-2">
      <label className="flex flex-wrap items-center gap-3">
        Euler step {steps} of 8
        <input className="min-w-0 flex-1" type="range" min="0" max="8"
          value={steps} onChange={event => setSteps(+event.target.value)} />
      </label>
      <svg viewBox="0 0 350 155" className="w-full" role="img"
        aria-label={`Temperature along the rod after ${steps} steps. Midpoint: selected ${chosen[n].toFixed(4)}, original ${reference[n].toFixed(4)}.`}>
        <path d={`M42 16V126 M42 ${y(0)}H338 M42 ${y(1)}H338`} stroke="var(--line)" />
        <g fill="currentColor" fontSize="12">
          <text x="34" y={y(1) + 4} textAnchor="end">1</text>
          <text x="34" y={y(0) + 4} textAnchor="end">0</text>
          <text x="42" y="146">0</text>
          <text x="190" y="146" textAnchor="middle">Position along rod</text>
          <text x="338" y="146" textAnchor="end">1</text>
        </g>
        <g fill="none" strokeLinejoin="round">
          <polyline points={trace(chosen)} stroke="var(--blue)" strokeWidth="3" />
          <polyline points={trace(reference)} stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 4" />
        </g>
      </svg>
      <div className="text-sm tabular-nums">
        Midpoint temperature: <strong style={{ color: "var(--blue)" }}>selected {chosen[n].toFixed(4)}</strong>
        {" · "}dashed original {reference[n].toFixed(4)}
      </div>
      <div className="text-sm">
        At Δt/h² = 0.07 the fastest mode of the selected rule multiplies by{" "}
        <strong>{multiplier.toFixed(3)}</strong> each step.
        {multiplier < 0 ? " It reverses sign and " : " It "}
        {Math.abs(multiplier) > 1 ? "grows." : "shrinks."}
      </div>
    </div>
  );
}

export default function Spectrum() {
  const [choice, set] = useState("1/3"),
    [scale, setScale] = useState("both"),
    [n, setN] = useState(16);
  const w = choice === "1/3" ? 1 / 3 : choice === "1/2" ? 0.5 : 0.6;
  const mass = scale === "neither" ? 1 : 2,
    stiffness = scale === "both" ? 2 : 1;
  const ratio = stiffness / mass;
  const { first, limit } = rates(n, w);
  const error = Math.abs(first * ratio - Math.PI ** 2);
  return (
    <figure>
      <div className="grid gap-3">
        <label>
          Endpoint weight{" "}
          <select value={choice} onChange={(e) => set(e.target.value)}>
            {["1/3", "1/2", "3/5"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Double weights in{" "}
          <select value={scale} onChange={(e) => setScale(e.target.value)}>
            <option value="neither">Neither matrix</option>
            <option value="both">Both matrices</option>
            <option value="mass">Mass only</option>
          </select>
        </label>
        <label>
          Elements{" "}
          <select value={n} onChange={(e) => setN(+e.target.value)}>
            {[1, 2, 4, 8, 16, 32, 64].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>
      <Rod n={n} w={w} ratio={ratio} limit={limit / ratio} />
      <table>
        <caption>Tests of the mass rule and resulting dynamics</caption>
        <tbody>
          <tr>
            <th>Odd moments</th>
            <td>Pass</td>
          </tr>
          <tr>
            <th>Integral of 1</th>
            <td>
              {mass * 2} · {mass === 1 ? "pass" : "fail"}
            </td>
          </tr>
          <tr>
            <th>Integral of x²</th>
            <td>
              {(2 * mass * w).toFixed(5)} ·{" "}
              {mass === 1 && choice === "1/3" ? "pass" : "fail"}
            </td>
          </tr>
          <tr>
            <th>Slow decay rate</th>
            <td>{(first * ratio).toFixed(8)}</td>
          </tr>
          <tr>
            <th>Absolute error</th>
            <td>{error.toExponential(3)}</td>
          </tr>
          <tr>
            <th>Observed order</th>
            <td>
              {n === 1
                ? "Need two meshes"
                : Math.log2(Math.abs(rates(n / 2, w).first * ratio - Math.PI ** 2) / error).toFixed(3)}
            </td>
          </tr>
          <tr>
            <th>Euler limit Δt/h²</th>
            <td>{(limit / ratio).toFixed(5)}</td>
          </tr>
        </tbody>
      </table>
      <figcaption>
        Lines join nodal temperatures. Both runs start with the same sine arch,
        raised by 0.5% at midpoints and lowered by 0.5% at vertices. The dashed
        run always uses 1/3 without doubling. Order compares slow decay rate
        errors on this mesh and one with half as many elements, independently
        of the Euler steps.
      </figcaption>
    </figure>
  );
}
