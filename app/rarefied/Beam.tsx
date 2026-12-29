"use client";

import { useState } from "react";
import { impact } from "./impact";

export default function Beam() {
  const [degrees, setDegrees] = useState(45);
  const [mirror, setMirror] = useState(true);
  const { c, s, outX, outY, drag, transverse } = impact(degrees, mirror);
  const x = 36 * drag;
  const y = 36 * transverse;
  return (
    <figure>
      <div className="flex flex-wrap items-center justify-between gap-x-6">
        <label className="grow">Tilt from face-on: <strong>{degrees}°</strong>
          <input type="range" min={0} max={90} value={degrees} aria-valuetext={`${degrees} degrees`}
            onChange={event => setDegrees(event.target.valueAsNumber)} />
        </label>
        <label className="flex items-center gap-2 py-2">
          <input type="checkbox" checked={mirror} onChange={event => setMirror(event.target.checked)} />
          Mirror reflection
        </label>
      </div>
      <svg viewBox="-180 -118 360 242" className="w-full" role="img"
        aria-label={`Gas travels right. ${degrees === 90 ? 'The beam misses the edge-on plate.' : mirror ? 'Molecules rebound. The force is normal to the plate.' : 'Molecules stop. The force points right.'}`}>
        <path d={`M-174 ${-88*c} H${88*s} L${-88*s} ${88*c} H-174 Z`} fill="var(--wash)" />
        <g stroke="var(--muted)" fill="none" strokeWidth="1.5">
          {[-80, -60, -40, -20, 0, 20, 40, 60, 80].map(h => (
            <path key={h} d={`M-174 ${h} h27 m-5 -4 l5 4 -5 4 m5 -4 H${Math.abs(h) < 88*c ? -h*s/c : 174}`} />
          ))}
        </g>
        {mirror && c > 0 && <g transform={`rotate(${Math.atan2(outY, outX) * 180 / Math.PI})`} fill="var(--ink)">
          <line x2={108} stroke="var(--ink)" strokeWidth="2" strokeDasharray="5 3" />
          <path d="M108 0 l-10 -4 v8 Z" />
        </g>}
        <line x1={-88*s} y1={88*c} x2={88*s} y2={-88*c} stroke="var(--ink)" strokeWidth="5" />
        {c > 0 && <g stroke="var(--blue)" fill="var(--blue)">
          <path d={`M0 0 H${x} V${y}`} strokeDasharray="3 3" fill="none" />
          <path d={`M0 0 L${x} ${y}`} strokeWidth="3" />
          <path d="M0 0 l-11 -5 v10 Z" transform={`translate(${x} ${y}) rotate(${mirror ? degrees : 0}) scale(${Math.min(1, Math.hypot(x,y)/14)})`} />
        </g>}
      </svg>
      <output className="flex flex-wrap justify-between gap-x-4 font-semibold tabular-nums">
        <span>Beam caught {(100*c).toFixed(1)}%</span>
        <span>Drag {drag.toFixed(3)}</span>
        <span>Side force {transverse.toFixed(3)}</span>
      </output>
      <figcaption>Side view. The shaded strip feeds the plate. The black dashed arrow follows one reflected molecule; switch reflection off to capture it instead. The blue arrow shows the total force in units of qA, with drag to the right and side force down. The percentage compares intercepted mass with the face-on case.</figcaption>
    </figure>
  );
}
