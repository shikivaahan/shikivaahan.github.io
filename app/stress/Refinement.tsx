"use client";

import { useState } from "react";
import { sample } from "./model";

const cases = [
  { name: "Crack", radius: 0, color: "#a24421" },
  { name: "Notch", radius: 1 / 32, color: "var(--blue)" },
].map(model => ({
  ...model,
  rows: Array.from({ length: 10 }, (_, i) => sample(4 * 2 ** i, model.radius)),
}));

// The drawing follows the mesh: one interval always spans 48 drawing units.
function Tip({ radius, color, count }: { radius: number; color: string; count: number }) {
  const opening = Math.sqrt(2 * radius * count * 48 * 96);
  return (
    <svg viewBox="0 0 300 80" className="w-full" aria-hidden="true">
      <rect width="300" height="80" fill={color} opacity="0.09" />
      <g transform="translate(96 40)">
        <path d={`M-96 ${-opening} Q96 0 -96 ${opening}`} fill="white" stroke={color} strokeWidth="2" />
        <path d="M0 0H192 M0 -9v18 M48 -9v18 M96 -9v18 M144 -9v18 M192 -9v18" stroke="currentColor" />
        {[24, 72, 120, 168].map(x => <circle key={x} cx={x} r={x === 24 ? 5 : 3} fill={color} />)}
        <path d="M24 -8V-20H48" fill="none" stroke={color} />
        <text x="53" y="-16" fontSize="13" fill={color}>first sample</text>
      </g>
    </svg>
  );
}

const x = (i: number) => 32 + 28 * i;
const y = (stress: number) => 158 - 24 * Math.log2(stress);

export default function Refinement() {
  const [level, setLevel] = useState(3);
  const count = cases[0].rows[level].count;
  return (
    <figure>
      <label className="block font-medium">
        {count} intervals · first sample at 1/{2 * count}
        <input type="range" min="0" max="9" value={level} aria-valuetext={`${count} intervals`}
          onChange={event => setLevel(Number(event.target.value))} />
      </label>
      <div className="grid items-center gap-5 sm:grid-cols-2">
        <div className="grid gap-3">
          {cases.map(({ name, color, radius }) => (
            <div key={name}>
              <div className="mb-1 font-semibold" style={{ color }}>{name}</div>
              <Tip radius={radius} count={count} color={color} />
            </div>
          ))}
        </div>
        <div>
          <div className="mb-1 font-medium">Highest sampled shear stress</div>
          <svg viewBox="0 0 300 197" className="w-full" role="img" aria-label="With each doubling of interval count the crack peak rises by a factor of root two. The notch peak approaches eight.">
            {[2, 4, 8, 16, 32, 64].map(tick => (
              <g key={tick}>
                <path d={`M32 ${y(tick)}H284`} stroke="var(--line)" />
                <text x="24" y={y(tick) + 4} textAnchor="end" fontSize="12" fill="currentColor">{tick}</text>
              </g>
            ))}
            <path d={`M${x(level)} 8V137`} stroke="var(--muted)" strokeDasharray="3 3" />
            {cases.map(({ name, rows, color, radius }) => (
              <g key={name} stroke={color} fill="none">
                <polyline points={rows.map((row, i) => `${x(i)},${y(row.peak)}`).join(" ")}
                  strokeWidth="2" strokeDasharray={radius ? "5 3" : undefined} />
                <circle cx={x(level)} cy={y(rows[level].peak)} r={radius ? 3.5 : 6} fill={radius ? color : "white"} strokeWidth="2" />
              </g>
            ))}
            {[0, 3, 6, 9].map(i => <text key={i} x={x(i)} y="155" textAnchor="middle" fontSize="12" fill="currentColor">{4 * 2 ** i}</text>)}
            <text x="158" y="181" textAnchor="middle" fontSize="13" fill="currentColor">Intervals along the cut</text>
          </svg>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-[auto_auto_1fr] gap-x-3 gap-y-1 text-right" aria-live="polite">
        <span /><span>Peak</span><span>Force / exact force</span>
        {cases.map(({ name, rows, color }) => {
          const row = rows[level];
          return <div key={name} className="contents">
            <strong className="text-left" style={{ color }}>{name}</strong>
            <span>{row.peak.toFixed(3)}</span>
            <span>{(100 * row.force / row.exact).toFixed(4)}%</span>
          </div>;
        })}
      </div>
      <figcaption>Each view magnifies the first four intervals. The notch radius stays fixed as the view zooms in. Both graph scales double in equal steps. The solid line follows the crack, the dashed line the notch. Forces use all the intervals, including those outside the view.</figcaption>
    </figure>
  );
}
