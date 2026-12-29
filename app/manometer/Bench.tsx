"use client";

import { useState } from "react";
import { head, pressure, reading, travel } from "./tilt";

const rust = "#a24421";
const blue = "var(--blue)";
const ticks = Array.from({ length: 101 }, (_, i) => (
  <path key={i} d={`M${2 * i} -5v${i % 10 ? (i % 5 ? -3 : -6) : -10}`} />
));

export default function Bench() {
  const [angle, setAngle] = useState(30);
  const [limit, setLimit] = useState(1);
  const { distance, errors } = reading(angle, limit);
  const length = Math.min(distance, travel);
  return (
    <figure className="tabular-nums">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
        <label className="grow">
          Tilt above horizontal: <strong>{angle}°</strong>
          <input type="range" min="5" max="90" value={angle}
            aria-valuetext={`${angle} degrees`}
            onChange={(e) => setAngle(e.target.valueAsNumber)}
            className="block h-11 w-full accent-[var(--blue)]" />
        </label>
        <label>
          Angle reading limit
          <select className="block min-h-11 w-full" value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}>
            <option value="1">±1°</option>
            <option value="0.1">±0.1°</option>
            <option value="0.01">±0.01°</option>
          </select>
        </label>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {[90, 34, 30, 10, 5].map((a) => (
          <button key={a} type="button" aria-pressed={angle === a}
            className="min-h-11 min-w-11" onClick={() => setAngle(a)}>{a}°</button>
        ))}
      </div>
      <svg className="mx-auto block w-full max-w-lg" viewBox="0 0 392 256"
        fill="currentColor" fontSize="17" role="img"
        aria-label={`At ${angle} degrees the ${pressure} Pa difference needs ${distance.toFixed(1)} mm of the ${travel} mm scale.`}>
        <g transform="translate(26 219)">
          <path d="M0 -200A200 200 0 0 1 200 0H0Z" stroke="var(--line)" fill="none" />
          {Array.from({ length: 19 }, (_, i) => (
            <path key={i} transform={`rotate(${-5 * i})`} d={`M201 0h${i % 3 ? 4 : 9}`}
              stroke="var(--muted)" />
          ))}
          <path d={`M0 ${-head}H222`} stroke={blue} strokeDasharray="4 4" fill="none" />
          <g transform={`rotate(${-angle})`}>
            <path d={`M0 0H${travel}`} stroke="var(--line)" strokeWidth="9" />
            <g stroke="currentColor" strokeWidth="0.85">{ticks}</g>
            <path d={`M0 0H${length}`} stroke={blue} strokeWidth="7" />
            <path d={`M${length} -9v18`} stroke={errors ? blue : rust} strokeWidth="3" />
          </g>
          <circle r="4" />
          <text y="26">Zero</text>
          <path d={`M219 0h6m-3 0v${-head}m-3 0h6`} stroke={blue} fill="none" />
          <text x="231" y="-18" fill={blue}>{head.toFixed(2)} mm</text>
          <text x="231" y="3">vertical rise</text>
          <text x="231" y="-146">Travel needed</text>
          <text x="231" y="-120" fontWeight="600" fill={errors ? blue : rust}>{distance.toFixed(1)} mm</text>
          <text x="231" y="-96">of {travel} mm</text>
        </g>
      </svg>
      <output className="block min-h-36">
        {errors ? <>
          {([['Two readings', errors.ruler, blue], ['Tilt', errors.tilt, rust]] as const).map(([label, value, color]) => (
            <span key={label} className="grid grid-cols-[7em_1fr_5em] items-center gap-2">
              <span>{label}</span>
              <span className="h-2 bg-[var(--line)]">
                <span className="block h-full" style={{ width: `${value / 18 * 100}%`, background: color }} />
              </span>
              <span className="text-right">{value.toFixed(2)} Pa</span>
            </span>
          ))}
          <strong className="mt-3 block">Standard uncertainty: {errors.standard.toFixed(2)} Pa</strong>
          Possible reports: {errors.lower.toFixed(2)} to {errors.upper.toFixed(2)} Pa
        </> : <span style={{ color: rust }}>
          Off scale by {(distance - travel).toFixed(1)} mm. Raise the tube to at least 8° to read this pressure in whole-degree steps.
        </span>}
      </output>
      <figcaption>
        The blue line follows the liquid from its initial mark. Each small tick is 2 mm. The bars show first-order standard uncertainties on the same 0–18 Pa scale. The range below them uses the full error limits.
      </figcaption>
    </figure>
  );
}
