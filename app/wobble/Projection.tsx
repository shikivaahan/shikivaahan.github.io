"use client";

import { useState } from "react";
import { compare, initialTransverse } from "./momentum";

const startX = 36 + 46 * initialTransverse;
const rust = "#98411e";

export default function Projection() {
  const [removed, setRemoved] = useState(50);
  const { transverse, internal, external } = compare(removed);
  const x = 36 + 46 * transverse;
  const y = 220 - 46 * internal.axial;
  return (
    <figure>
      <label className="block font-medium">
        Transverse momentum removed: {removed}%
        <input type="range" min="0" max="100" value={removed} aria-valuetext={`${removed}%`}
          onChange={event => setRemoved(event.currentTarget.valueAsNumber)} />
      </label>
      <div className="grid items-center gap-4 sm:grid-cols-2">
        <svg className="mx-auto w-full max-w-80" viewBox="0 0 280 256" role="img"
          aria-label={`Angular momentum in body components. At transverse momentum ${transverse.toFixed(2)}, the axial component is ${internal.axial.toFixed(2)} with internal loss and 2 with external braking, all in newton metre seconds.`}>
          <g fill="var(--muted)" fontSize="13">
            <text x="36" y="16">Axial momentum</text>
            <text x="250" y="249" textAnchor="end">Transverse momentum</text>
            <path d="M36 28V220H250" stroke="currentColor" fill="none" />
            {[0, 2, 4].map(n => <text key={n} x="22" y={225 - 46 * n} textAnchor="end">{n}</text>)}
            <text x="128" y="235" textAnchor="middle">2</text>
            <text x="220" y="235" textAnchor="middle">4</text>
          </g>
          <g fill="none" strokeWidth="2">
            <path d="M128 216v8M220 216v8" stroke="var(--muted)" />
            <path d={`M${x} ${y}V220`} stroke="var(--muted)" strokeDasharray="3 4" />
            <path d={`M36 36A184 184 0 0 1 ${startX} 128`} stroke="var(--blue)" strokeWidth="3" />
            <path d={`M36 128H${startX}`} stroke={rust} strokeWidth="3" strokeDasharray="6 3" />
            <path d={`M36 220L${x} ${y}`} stroke="var(--blue)" />
            <path d={`M36 220L${x} 128`} stroke={rust} />
          </g>
          <circle cx={startX} cy="128" r="8" fill="none" stroke="currentColor" />
          <text x={startX + 14} y="133" fontSize="14">Start</text>
          <circle cx={x} cy={y} r="6" fill="var(--blue)" />
          <rect x={x - 4} y="124" height="8" width="8" fill={rust} stroke="white" />
        </svg>
        <output className="grid gap-2">
          <span className="grid grid-cols-[1fr_4rem_4rem] text-right text-xs font-semibold">
            <span className="col-start-2 text-[var(--blue)]">Internal</span>
            <span style={{ color: rust }}>External</span>
          </span>
          {([["Axial gyro", "rad/s", internal.spin, external.spin],
            ["Total rate", "rad/s", internal.rate, external.rate],
            ["Energy", "J", internal.energy, external.energy],
            ["Cone angle", "°", internal.angle, external.angle],
          ] as const).map(([name, unit, a, b]) => (
            <span key={name} className="grid grid-cols-[1fr_4rem_4rem] items-baseline text-right">
              <span className="text-left">{name} <span className="text-xs">{unit}</span></span>
              <span className="font-semibold text-[var(--blue)]">{a.toFixed(2)}<span className="sr-only"> internal</span></span>
              <span className="font-semibold" style={{ color: rust }}>{b.toFixed(2)}<span className="sr-only"> external</span></span>
            </span>
          ))}
        </output>
      </div>
      <figcaption>Blue circle: internal losses. Rust square: external braking. Both axes show angular momentum in N·m·s. The sloping lines give the momentum vectors in a plane that follows the transverse component. The slider compares states, not elapsed times.</figcaption>
    </figure>
  );
}
