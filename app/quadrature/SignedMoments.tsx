"use client";

import { useState } from "react";
import { moments } from "./moments";

function third(v: number) {
  return v === 0 ? "0" : (v < 0 ? "−" : "") + Math.round(3 * Math.abs(v)) + "/3";
}

export default function Moments() {
  const [scale, setScale] = useState(2);
  return (
    <figure>
      <label className="flex flex-wrap gap-3 items-center">
        Weights at −1, 0 and 1
        <select value={scale} onChange={event => setScale(+event.target.value)}>
          <option value={1}>1/3, 4/3, 1/3</option>
          <option value={2}>Double all three</option>
          <option value={0}>Set all to zero</option>
        </select>
      </label>
      <div className="grid gap-4 mt-5" aria-live="polite" aria-atomic="true">
        {moments(scale).map(({ name, values, parts, target, sum }) => {
          const y = values.map(v => 43 - 30 * v);
          // Bézier control ordinate for a quadratic passing through all three samples.
          const control = 2 * y[1] - (y[0] + y[2]) / 2;
          const lengths = parts.map(v => Math.abs(v) * 38);
          const positive = (parts[0] > 0 ? lengths[0] : 0) + (parts[1] > 0 ? lengths[1] : 0);
          return (
            <div key={name} className="grid gap-x-5 items-center grid-cols-[repeat(auto-fit,minmax(min(100%,17rem),1fr))]">
              <svg viewBox="0 0 288 86" className="mx-auto w-full max-w-[23rem]" aria-hidden="true">
                <path d="M6 43H74 M40 5V81" stroke="var(--muted)" />
                <path d={`M10 ${y[0]}Q40 ${control} 70 ${y[2]}`} fill="none" stroke="currentColor" strokeWidth="2" />
                {[10, 40, 70].map((cx, i) => (
                  <circle key={cx} cx={cx} cy={y[i]} r="3.5" fill="var(--blue)" />
                ))}
                <g transform="translate(115 43)">
                  <path d="M-6 0H164 M0 -26V26 M76 -26V26 M152 -26V26" stroke="var(--line)" />
                  {parts.map((part, i) => (
                    <rect key={i} x={i === 2 ? positive : i === 1 && part > 0 ? lengths[0] : 0}
                      y={part < 0 ? 2 : -20} width={lengths[i]} height="18"
                      fill={part < 0 ? "var(--ink)" : "var(--blue)"} stroke="var(--wash)" />
                  ))}
                  <g fill="currentColor" fontSize="13" textAnchor="middle">
                    <text x="0" y="39">0</text><text x="76" y="39">2</text><text x="152" y="39">4</text>
                    <text x="-13" y="-7">+</text><text x="-13" y="15">−</text>
                  </g>
                </g>
              </svg>
              <div>
                <strong>{name} · {sum === target ? "pass" : "fail"}</strong>
                <div>{parts.map((v, i) => (i === 0 ? "" : v < 0 ? " − " : " + ") + third(i === 0 ? v : Math.abs(v))).join("")} = {sum}</div>
                <span className="text-(--muted)">True area: {target}</span>
              </div>
            </div>
          );
        })}
      </div>
      <figcaption>
        The three dots sample x, (3x² − 1)/2 and 1 on [−1, 1]. Each bar segment
        is a sample times its weight. Equal lengths above and below the line
        cancel. Change all three weights together. Which test notices?
      </figcaption>
    </figure>
  );
}
