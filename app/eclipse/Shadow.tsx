"use client";

import { useMemo, useState } from "react";

const rad = Math.PI / 180;
const earth = 6378136.3;
const a = earth + 700000;
const halfAngle = Math.asin(earth / a) / rad;
const entry = 180 - halfAngle;
const exit = 180 + halfAngle;
const radius = 95;
const limb = radius * (earth / a);
const chordX = 113 + radius * Math.cos(entry * rad);
const gain = "var(--blue)";
const loss = "#a24421";
const thrust = "#8e4182";

function point(deg: number) {
  return `${113 + radius * Math.cos(deg * rad)} ${112 - radius * Math.sin(deg * rad)}`;
}

// Signed power is proportional to sin(phase + tilt). Split at its zeros
// and at the shadow contacts so each arc has exactly one sign.
function lap(tilt: number, shadow: boolean) {
  const stops = [0, entry, exit, 360, 180 - tilt];
  if (tilt) stops.push(tilt > 0 ? 360 - tilt : -tilt);
  stops.sort((x, y) => x - y);
  const acceleration = 2 * (1361 / 299792458) * 10 * Math.cos(tilt * rad) ** 2;
  let added = 0;
  let removed = 0;
  const arcs = stops.slice(1).map((end, i) => {
    const start = stops[i];
    const dark = shadow && start >= entry && end <= exit;
    const work = dark
      ? 0
      : a * acceleration *
        (Math.cos((start + tilt) * rad) - Math.cos((end + tilt) * rad));
    if (work > 0) added += work;
    else removed -= work;
    return (
      <path
        key={start}
        d={`M${point(start)} A95 95 0 0 0 ${point(end)}`}
        fill="none"
        stroke={dark ? "#57677b" : work > 0 ? gain : loss}
        strokeDasharray={dark ? "4 4" : undefined}
        strokeWidth={dark ? 2 : 4}
      />
    );
  });
  return { arcs, added, removed };
}

function signed(n: number) {
  const rounded = Math.round(Math.abs(n));
  return rounded ? `${n > 0 ? "+" : "−"}${rounded}` : "0";
}

export default function Shadow() {
  const [shadow, setShadow] = useState(false);
  const [tilt, setTilt] = useState(30);
  const [phase, setPhase] = useState(0);
  const dark = shadow && phase > entry && phase < exit;
  const projection = Math.sin((phase + tilt) * rad);
  const status = dark
    ? "In shadow: no push"
    : Math.abs(projection) < 1e-10
      ? "Sideways push: no work"
      : projection > 0
        ? "Light adds energy"
        : "Light takes energy away";
  const { arcs, added, removed } = useMemo(() => lap(tilt, shadow), [tilt, shadow]);
  const length = 44 * Math.cos(tilt * rad) ** 2;
  return (
    <figure>
      <div className="flex flex-wrap justify-between gap-2">
        <label className="flex flex-wrap items-center gap-2">
          Light
          <select
            value={shadow ? "shadow" : "full"}
            onChange={(e) => setShadow(e.target.value === "shadow")}
          >
            <option value="full">Always on</option>
            <option value="shadow">Earth’s shadow</option>
          </select>
        </label>
        <label className="flex flex-wrap items-center gap-2">
          Mirror
          <select value={tilt} onChange={(e) => setTilt(Number(e.target.value))}>
            <option value="30">+30° tilt</option>
            <option value="0">Face on</option>
            <option value="-30">−30° tilt</option>
          </select>
        </label>
      </div>
      <svg
        className="my-2 w-full"
        viewBox="0 0 370 224"
        role="img"
        aria-label={`Counterclockwise from noon on the right. Motion at ${phase}° from noon. ${
          dark ? "Earth blocks the light" : `Light pushes left${tilt ? (tilt > 0 ? " and up" : " and down") : ""}`
        }. ${status}.`}
      >
        {shadow && <rect y={112 - limb} width="113" height={2 * limb} fill="#d2dce7" />}
        <circle cx="113" cy="112" r={limb} fill="#bdcddd" />
        <path d={`M113 ${112 - limb}a${limb} ${limb} 0 0 1 0 ${2 * limb}`} fill="#dae4ee" />
        <text x="126" y="117" textAnchor="middle" fill="currentColor">Earth</text>
        {arcs}
        {shadow && (
          <g fill="currentColor">
            <path d={`M${chordX} ${112 - limb}v${2 * limb}m-5-10 5 10 5-10`} fill="none" stroke="currentColor" strokeWidth="2" />
            <text x={chordX - 19} y="17">P</text>
            <text x={chordX - 19} y="219">Q</text>
          </g>
        )}
        <g transform={`translate(${point(phase)})`}>
          <circle r="9" fill="white" stroke="currentColor" strokeWidth="2" />
          <path d="M-6 -4 2 0 -6 4Z" fill="currentColor" transform={`rotate(${-90 - phase}) translate(2 0)`} />
        </g>
        <g textAnchor="middle" fill="currentColor">
          <text x="295" y="22">Sunlight</text>
          <path d="M348 35H242l10-5v10l-10-5" fill="#9a6a16" stroke="#9a6a16" strokeWidth="2" />
          <text x="295" y="200">Motion</text>
          <text x="295" y="219" fill={thrust}>{dark ? "No push" : "Push"}</text>
        </g>
        <g transform="translate(295 114)">
          <g transform={`rotate(${tilt})`}>
            <path d="M0 -32V32" stroke="#71869c" strokeWidth="7" />
            <path d="M3 -32V32" stroke="white" strokeWidth="2" />
          </g>
          <path
            d="M0 -2H46V-7L59 0 46 7V2H0Z"
            fill="currentColor"
            transform={`rotate(${-90 - phase})`}
          />
          {!dark && (
            <path
              d={`M0 -2H${length - 11}V-7L${length} 0 ${length - 11} 7V2H0Z`}
              fill={thrust}
              stroke="white"
              transform={`rotate(${180 + tilt})`}
            />
          )}
          <circle r="3" fill="currentColor" />
        </g>
      </svg>
      <label className="block">
        <span className="flex flex-wrap justify-between gap-x-2">
          <span>From noon: {phase}°</span>
          <strong>{status}</strong>
        </span>
        <input
          type="range"
          aria-label="Position from noon"
          aria-valuetext={`${phase} degrees. ${status}`}
          min={0}
          max={360}
          value={phase}
          onChange={(e) => setPhase(e.currentTarget.valueAsNumber)}
        />
      </label>
      <div className="border-t border-[var(--line)] pt-3" aria-live="polite">
        <strong>Work over a whole orbit · J/kg</strong>
        <div className="mt-1 flex flex-wrap justify-between gap-x-3">
          <span style={{ color: gain }}>Gains {signed(added)}</span>
          <span style={{ color: loss }}>Losses {signed(-removed)}</span>
          <strong>Net {signed(added - removed)}</strong>
        </div>
      </div>
      <figcaption>
        The marker moves anticlockwise. Blue arcs add energy, brown arcs take
        it away. The magnified mirror on the right keeps the same orientation
        relative to the page; compare arrow directions, not lengths. In shadow
        the path is dashed. The straight line from entry P to exit Q only
        measures displacement. Perfect mirror, 10 m²/kg, 700 km circular
        reference orbit, no drag. Totals rounded independently.
      </figcaption>
    </figure>
  );
}
