"use client";

import { useState } from "react";

const mu = 3.986004418e14;
const radius = 6378136.3;
const pressure = 1361 / 299792458;
const rad = Math.PI / 180;
const blue = "var(--blue)";
const rust = "#a24421";

function Range({
  label,
  value,
  set,
  min,
  max,
  step = 1,
  unit,
}: {
  label: string;
  value: number;
  set: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  unit: string;
}) {
  return (
    <label className="block">
      <span className="flex justify-between gap-2">
        {label}{" "}
        <strong>
          {value}
          {unit}
        </strong>
      </span>
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => set(e.currentTarget.valueAsNumber)}
      />
    </label>
  );
}

export default function Power() {
  const [tilt, setTilt] = useState(35.3);
  const [beta, setBeta] = useState(0);
  const [specular, setSpecular] = useState(70);
  const [ratio, setRatio] = useState(10);
  const [height, setHeight] = useState(700);
  const [density, setDensity] = useState(1);
  const a = radius + height * 1000;
  const v = Math.sqrt(mu / a);
  const rho = (height === 700 ? 2.36e-14 : 6.95e-15) * density;
  const cosB = Math.cos(beta * rad);
  const delta = Math.acos(Math.min(1, Math.sqrt(1 - (radius / a) ** 2) / cosB));
  const L = Math.PI - delta;
  const s = Math.sin(tilt * rad),
    c = Math.cos(tilt * rad),
    f = specular / 100;
  const k = pressure * ratio * c;
  const ax = -k * cosB * (1 - f + 2 * f * c * c);
  const ay = k * 2 * f * c * s;
  const projection = Math.hypot(c * cosB, s);
  const work = 2 * a * Math.sin(delta) * ay;
  const loss = 2 * rho * 2.2 * ratio * mu * projection;
  const change = ((2 * a ** 2) / mu) * (work - loss);
  const peak = Math.max(0.05, Math.ceil(v * Math.hypot(ax, ay) * 20) / 20);
  const x = (theta: number) => 57 + (theta * 354) / (2 * Math.PI);
  const y = (w: number) => 94 - (69 * w) / peak;
  const path = (from: number, to: number) => {
    const count = Math.max(1, Math.ceil((to - from) / (2 * rad)));
    return Array.from({ length: count + 1 }, (_, i) => {
      const t = from + ((to - from) * i) / count;
      const w = v * (-ax * Math.sin(t) + ay * Math.cos(t));
      return `${x(t).toFixed(2)},${y(w).toFixed(2)}`;
    }).join(" ");
  };
  const end = 2 * Math.PI - L;
  const duration = (delta * 2 * a) / v / 60;
  return (
    <figure>
      <strong>Optical power per kilogram · light only · W/kg</strong>
      <svg
        className="my-2 w-full"
        viewBox="0 0 434 198"
        role="img"
        aria-label={`Optical power from noon to noon. The sail receives ${work.toFixed(1)} joules per kilogram over the orbit, with ${duration.toFixed(1)} minutes in shadow.`}
      >
        <rect
          x={x(L)}
          width={x(end) - x(L)}
          y="15"
          height="158"
          fill="#d7dfe9"
        />
        {[peak, 0, -peak].map((w) => (
          <g key={w}>
            <path
              d={`M57 ${y(w)}h354`}
              stroke={w === 0 ? "#78879a" : "#bdc8d4"}
            />
            <text x="49" y={y(w) + 5} textAnchor="end" fill="currentColor">
              {w.toFixed(2)}
            </text>
          </g>
        ))}
        {[0, 90, 180, 270, 360].map((deg) => (
          <text
            key={deg}
            x={x(deg * rad)}
            y="192"
            textAnchor="middle"
            fill="currentColor"
          >
            {deg}°
          </text>
        ))}
        <defs>
          <linearGradient id="signed-power" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="25" y2="163">
            <stop offset=".5" stopColor={blue} />
            <stop offset=".5" stopColor={rust} />
          </linearGradient>
        </defs>
        <g fill="none" strokeWidth="2.8">
          <polyline points={path(0, L)} stroke="url(#signed-power)" />
          <polyline points={path(end, 2 * Math.PI)} stroke="url(#signed-power)" />
          {delta > 0 && (
            <>
              <polyline
                points={path(L, end)}
                stroke="var(--muted)"
                strokeDasharray="6 4"
              />
              <path d={`M${x(L)} 94H${x(end)}`} stroke="var(--ink)" />
            </>
          )}
        </g>
      </svg>
      <div className="mb-5">
        {duration === 0 ? "No eclipse" : `${duration.toFixed(1)} min in shadow`}{" "}
        <br />
        Light {work.toFixed(1)} − drag {loss.toFixed(1)} = {(work - loss).toFixed(1)} J/kg
        <br />
        <strong>Change in semi-major axis (Δa): {change.toFixed(1)} m per orbit</strong>
      </div>
      <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
        <Range
          label="Tilt α"
          value={tilt}
          set={setTilt}
          min={-90}
          max={90}
          step={0.1}
          unit="°"
        />
        <Range
          label="Sun elevation β"
          value={beta}
          set={setBeta}
          min={0}
          max={90}
          unit="°"
        />
        <Range
          label="Specular fraction"
          value={specular}
          set={setSpecular}
          min={0}
          max={100}
          unit="%"
        />
        <Range
          label="Area / mass"
          value={ratio}
          set={setRatio}
          min={0.5}
          max={25}
          step={0.5}
          unit=" m²/kg"
        />
        <Range
          label="Density scale"
          value={density}
          set={setDensity}
          min={0}
          max={4}
          step={0.05}
          unit="×"
        />
        <label className="flex items-center justify-between gap-2">
          Altitude
          <select
            value={height}
            onChange={(e) => setHeight(Number(e.target.value))}
          >
            <option value={700}>700 km</option>
            <option value={800}>800 km</option>
          </select>
        </label>
      </div>
      <figcaption>
        Noon is 0°, midnight is 180°. Blue adds energy, brown takes it away.
        The dashed section shows what the shadow removes. Drag acts throughout and is
        included in Δa, not in the curve. Positive tilt points the front normal
        towards the shadow exit. Each elevation resets the normal relative to
        the Sun. At 90° the noon axis is the limiting one.
      </figcaption>
    </figure>
  );
}
