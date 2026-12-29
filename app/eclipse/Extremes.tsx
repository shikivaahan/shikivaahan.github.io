"use client";

import { useState } from "react";
import { extremes } from "./lap";

const x = (angle: number) => 40 + (angle + 90) * 1.6;
const y = (metres: number) => 94 - metres * 0.15;
const series = [
  { label: "Apogee", sign: 1, ink: "var(--blue)" },
  { label: "Mean radius of the two ends", sign: 0, ink: "currentColor" },
  { label: "Perigee", sign: -1, ink: "#a24421" },
].map((line) => ({
  ...line,
  points: Array.from({ length: 91 }, (_, i) => {
    const tilt = -90 + i * 2;
    const { axis, shape } = extremes(tilt);
    return `${x(tilt).toFixed(1)},${y(axis + line.sign * shape).toFixed(2)}`;
  }).join(" "),
}));

function metres(m: number) {
  const n = Math.round(m);
  return `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n)} m`;
}

export default function Extremes() {
  const [tilt, setTilt] = useState(35.26);
  const { axis, shape } = extremes(tilt);
  return (
    <figure>
      <strong>Change after one lap · metres</strong>
      <svg className="w-full" viewBox="0 0 350 208" role="img"
        aria-label={`At ${tilt} degrees of tilt, apogee ${metres(axis + shape)}, semi-major axis ${metres(axis)}, perigee ${metres(axis - shape)}.`}>
        {[-500, 0, 500].map((v) => (
          <g key={v}>
            <path d={`M40 ${y(v)}H328`} stroke={v ? "#bdc8d4" : "#818da0"} />
            <text x="35" y={y(v) + 5} textAnchor="end" fill="var(--muted)" fontSize="14">{v}</text>
          </g>
        ))}
        {[-90,-45,0,45,90].map((v) => (
          <text key={v} x={x(v)} y="202" textAnchor="middle" fill="currentColor" fontSize="15">{v}°</text>
        ))}
        <path d={`M${x(tilt)} 7V181`} stroke="var(--muted)" strokeDasharray="2 3" />
        <path d={`M${x(tilt)} ${y(axis + shape)}V${y(axis - shape)}`} stroke="currentColor" strokeWidth="2" />
        {series.map(({ label, sign, ink, points }) => (
          <g key={label} stroke={ink} strokeWidth="2.5">
            <polyline points={points} fill="none" strokeDasharray={sign ? undefined : "6 3"} />
            <circle cx={x(tilt)} cy={y(axis + sign * shape)} r="4" fill="white" />
          </g>
        ))}
      </svg>
      <label className="block">
        Mirror tilt: {tilt}°
        <input type="range" min={-90} max={90} step={0.01} value={tilt}
          aria-valuetext={`${tilt} degrees. Apogee ${metres(axis + shape)}, semi-major axis ${metres(axis)}, perigee ${metres(axis - shape)}.`}
          onChange={(e) => setTilt(e.target.valueAsNumber)} />
      </label>
      {series.map(({ label, sign, ink }) => (
        <div key={label} className="flex justify-between gap-2" style={{ color: ink }}>
          <span>{label}</span><strong className="whitespace-nowrap">{metres(axis + sign * shape)}</strong>
        </div>
      ))}
      <figcaption>
        The dashed curve tracks size. The two ends spread equally far from it as the orbit changes shape.
        First-order prediction for a perfect mirror at 700 km with Earth’s shadow, 10 m²/kg, Sun in the plane
        and no drag. Changes measured from the starting circle, rounded independently.
      </figcaption>
    </figure>
  );
}
