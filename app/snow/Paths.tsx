"use client";

import { useState } from "react";
import { green, infrared, pair, survival } from "./ice";

const x = (mm: number) => 57 + 146 * mm;
const y = (fraction: number) => 193 - 173 * fraction;
const curve = Array.from({ length: 101 }, (_, i) =>
  `${x(i / 50)},${y(survival(infrared, i / 50))}`).join(" ");
const percent = (n: number) => `${(100 * n).toFixed(1)}%`;

export default function Paths() {
  const [spread, setSpread] = useState(0.9);
  const { short, long, mean } = pair(infrared, spread);
  const left = x(1 - spread), right = x(1 + spread);
  const lengths = `${(1 - spread).toFixed(2)} and ${(1 + spread).toFixed(2)} mm`;

  return (
    <figure className="tabular-nums">
      <div className="flex flex-wrap justify-between gap-x-4 font-medium">
        <span>Infrared power left</span>
        <span style={{ color: "var(--blue)" }}>Average {percent(mean)}</span>
      </div>
      <svg viewBox="0 0 370 230" className="mx-auto w-full max-w-lg" role="img"
        aria-label={`Power falls exponentially with distance. At ${lengths}, ${percent(short)} and ${percent(long)} survive respectively.`}>
        <g fontSize="15" fill="currentColor">
          {[0, 0.25, 0.5, 0.75, 1].map(f => (
            <g key={f}>
              <line x1={x(0)} x2={x(2)} y1={y(f)} y2={y(f)} stroke="currentColor" opacity="0.18" />
              <text x="49" y={y(f) + 5} textAnchor="end">{100 * f}%</text>
            </g>
          ))}
          {[0, 1, 2].map(mm => <text key={mm} x={x(mm)} y="217" textAnchor="middle">{mm} mm</text>)}
        </g>
        <polyline points={curve} stroke="currentColor" strokeWidth="2.5" fill="none" />
        <g stroke="var(--blue)" strokeWidth="2" fill="var(--blue)">
          <path d={`M${left} 193 V${y(short)} M${right} 193 V${y(long)}`} strokeDasharray="3 4" />
          <line x1={left} y1={y(short)} x2={right} y2={y(long)} />
          <circle cx={left} cy={y(short)} r="4" />
          <circle cx={right} cy={y(long)} r="4" />
          <rect x={x(1) - 5} y={y(mean) - 5} width="10" height="10" stroke="var(--wash)" />
        </g>
      </svg>
      <label className="block">
        <span className="flex flex-wrap justify-between gap-x-4">Path lengths <span>{lengths}</span></span>
        <input className="w-full" type="range" min="0" max="0.9" step="0.05" value={spread}
          aria-label="Spread around one millimetre" aria-valuetext={lengths}
          onChange={e => setSpread(e.target.valueAsNumber)} />
      </label>
      <figcaption>
        The dots follow the absorption curve. The square halfway between them gives the combined survival for equal starting powers. At the same lengths, green light retains {(100 * pair(green, spread).mean).toFixed(4)}% on average.
      </figcaption>
    </figure>
  );
}
