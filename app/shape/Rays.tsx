"use client";

import { useState } from "react";
import { compare } from "./orbit";

const blue = "var(--blue)", rust = "#a24421";

export default function Rays() {
  const [a, setA] = useState(1.25);
  const [e, setE] = useState(0.6);
  const [timed, setTimed] = useState(false);
  const { rows, rms } = compare(a, e, timed);
  const second = rows[1];
  const angle = Math.atan2(second.uy, second.ux) * 180 / Math.PI;

  return (
    <figure>
      <div className="flex flex-wrap justify-center gap-x-6 font-medium">
        {[false, true].map((value) => (
          <label key={String(value)} className="flex min-h-11 cursor-pointer items-center gap-2">
            <input type="radio" name="sampling" className="size-5" checked={timed === value}
              onChange={() => setTimed(value)} />
            {value ? "Equal times" : "Equal angles"}
          </label>
        ))}
      </div>
      <div className="grid grid-cols-2 items-end gap-x-2 text-center font-medium">
        <span>Trial orbit</span><span>Unit directions</span>
        <svg viewBox="-203 -130 326 260" role="img" className="w-full"
          aria-label={`Ten positions on the trial ellipse, with Earth at the cross. The second is ${second.radius.toFixed(3)} units from Earth.`}>
          <g transform="scale(76 -76)">
            <circle r="1" fill="none" stroke="var(--muted)" strokeDasharray="0.04 0.05" strokeWidth="0.016" />
            <ellipse cx={-a * e} rx={a} ry={a * Math.sqrt(1 - e * e)} fill={blue} fillOpacity="0.045" stroke={blue} strokeWidth="0.026" />
            {rows.map(({ x, y, ux, uy, radius }, i) => (
              <g key={i}>
                <line x2={ux * Math.max(1, radius)} y2={uy * Math.max(1, radius)}
                  stroke={i === 1 ? blue : "var(--muted)"} strokeWidth={i === 1 ? 0.06 : 0.014} />
                <circle cx={ux} cy={uy} r="0.052" fill="var(--wash)" stroke={blue} strokeWidth="0.021" />
                <circle cx={x} cy={y} r={i === 1 ? 0.09 : 0.064} fill={blue} />
              </g>
            ))}
            <path d="M-.08 0H.08M0 -.08V.08" stroke="currentColor" strokeWidth="0.042" />
          </g>
        </svg>
        <svg viewBox="-163 -130 326 260" className="w-full" role="img"
          aria-label={`Each segment connects a unit prediction to its observation. Root mean square length ${rms.toFixed(4)}.`}>
          <g transform="scale(113 -113)">
            <circle r="1" fill="none" stroke="var(--muted)" strokeWidth="0.012" />
            {rows.map(({ ux, uy, observed }, i) => (
              <g key={i}>
                <line x2={ux} y2={uy} stroke={i === 1 ? blue : "var(--line)"} strokeWidth={i === 1 ? 0.038 : 0.012} />
                <line x1={ux} y1={uy} x2={observed.ux} y2={observed.uy} stroke={rust}
                  strokeWidth={i === 1 ? 0.045 : 0.015} strokeOpacity={i === 1 ? 1 : 0.45} />
              </g>
            ))}
            {rows.map(({ observed }, i) => (
              <circle key={i} cx={observed.ux} cy={observed.uy} r="0.069" fill="var(--wash)" stroke={rust} strokeWidth="0.02" />
            ))}
            {rows.map(({ ux, uy }, i) => <circle key={i} cx={ux} cy={uy} r={i === 1 ? 0.06 : 0.042} fill={blue} />)}
          </g>
        </svg>
      </div>
      <output className="block text-center">
        <strong>RMS gap {rms.toFixed(4)}</strong>
        <span className="block">Second ray: {angle.toFixed(1)}° at radius {second.radius.toFixed(3)}</span>
      </output>
      <div className="mt-4 grid gap-x-8 sm:grid-cols-2">
        <label>Size, <i>a</i> <b className="float-right">{a.toFixed(2)}</b>
          <input type="range" min="0.8" max="1.4" step="0.01" value={a} onChange={(event) => setA(event.target.valueAsNumber)} />
        </label>
        <label>Eccentricity, <i>e</i> <b className="float-right">{e.toFixed(2)}</b>
          <input type="range" min="0" max="0.75" step="0.01" value={e} onChange={(event) => setE(event.target.valueAsNumber)} />
        </label>
      </div>
      <button type="button" className="min-h-11 cursor-pointer text-[var(--blue)] underline underline-offset-4 hover:no-underline"
        onClick={() => { setA(1); setE(0.2); }}>Restore size and eccentricity only</button>
      {a === 1 && e === .2 && <p role="status">{timed
        ? "The original orbit and times put each dot inside its ring."
        : "The shape is right. The timetable is still wrong. Try equal times."}</p>}
      <figcaption>
        Project the blue dots onto the dashed unit circle about Earth. On the right,
        each line joins a prediction to its <span style={{ color: rust }}>observed ring</span> on that circle, enlarged.
        The gap is the root mean square of the ten line lengths. The heavier ray follows row two.
        These are synthetic observations, 48° apart in mean anomaly on the original orbit.
        Both orbits start at closest approach, facing right, with the same gravity and orientation.
      </figcaption>
    </figure>
  );
}
