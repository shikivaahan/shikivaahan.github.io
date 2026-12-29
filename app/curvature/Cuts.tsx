"use client";

import { useMemo, useState } from "react";
import { height, section } from "./model";

const number = (v: number) => (Math.abs(v) < 1e-10 ? 0 : v).toFixed(2).replace("-", "−");
const horizontal = (x: number, y: number) => 124 * x + 45 * y;
const project = (x: number, y: number, z: number) => `${horizontal(x,y)},${-70 * y - 52 * z}`;

// A quadratic Bézier through the two ends and the midpoint of a chord.
function wire(x: number, y: number, dx: number, dy: number, tilt: number, saddle: boolean) {
  const a = height(x - dx, y - dy, tilt, saddle);
  const b = height(x + dx, y + dy, tilt, saddle);
  const control = 2 * height(x, y, tilt, saddle) - (a + b) / 2;
  return `M${project(x - dx, y - dy, a)} Q${project(x, y, control)} ${project(x + dx, y + dy, b)}`;
}

function mesh(tilt: number, saddle: boolean) {
  let lines = "";
  for (let i = -9; i <= 9; i++) {
    const offset = i / 10, radius = Math.sqrt(1 - offset * offset);
    lines += wire(offset, 0, 0, radius, tilt, saddle) + wire(0, offset, radius, 0, tilt, saddle);
  }
  const edge = Array.from({ length: 144 }, (_, i) => {
    const x = Math.cos(i * Math.PI / 72), y = Math.sin(i * Math.PI / 72);
    return project(x, y, height(x, y, tilt, saddle));
  });
  return { lines, rim: `M${edge.join(" L")} Z` };
}

export default function Cuts() {
  const [angle, setAngle] = useState(45);
  const [tilt, setTilt] = useState(0);
  const [saddle, setSaddle] = useState(false);
  const { lines, rim } = useMemo(() => mesh(tilt, saddle), [tilt, saddle]);
  const { x, y, slope, second } = section(angle, tilt, saddle);
  const cut = wire(0, 0, x, y, tilt, saddle);
  const start = second / 2 - slope, end = second / 2 + slope;
  const plane = `${cut} L${project(x, y, 1.1)} L${project(-x, -y, 1.1)} Z`;
  const profile = `M-116,${-62 * start} Q0,${31 * second} 116,${-62 * end}`;
  return (
    <figure className="tabular-nums">
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <label className="flex items-center gap-2 min-h-11 cursor-pointer">
          <input type="checkbox" checked={saddle} onChange={e => setSaddle(e.target.checked)} />
          Replace hill with saddle
        </label>
        <button type="button" className="text-(--blue) hover:underline" onClick={() => { setAngle(45); setTilt(0); setSaddle(false); }}>Reset</button>
      </div>
      <div className="grid sm:grid-cols-2 items-center">
        <svg className="w-full max-w-90 mx-auto" viewBox="-152 -143 304 390" role="img" aria-label={`Wireframe ${saddle ? 'saddle' : 'hill'} cut at ${angle} degrees from x. The solid dot marks the positive end.`}>
          <path d={lines} stroke="#8091af" strokeWidth="1" fill="none" />
          <path d={rim} stroke="var(--muted)" strokeWidth="1.5" fill="none" />
          <path d={plane} stroke="var(--blue)" strokeWidth="1.2" fill="var(--blue)" fillOpacity=".14" />
          <path d={cut} stroke="white" strokeWidth="7" fill="none" />
          <path d={cut} stroke="var(--blue)" strokeWidth="4" fill="none" />
          <path d="M-86 205H-134l24.43 -38" stroke="var(--ink)" fill="none" />
          <circle cx={horizontal(x,y)} cy={-70 * y - 52 * end} r="6" fill="var(--blue)" stroke="white" strokeWidth="1.5" />
          <circle r="5" fill="white" stroke="var(--ink)" strokeWidth="2" />
          <g fill="var(--ink)" fontSize="15"><text x="-79" y="210">x</text><text x="-113" y="159">y</text></g>
        </svg>
        <div className="text-center">
          <strong>Cut seen face on</strong>
          <svg className="w-full max-w-90 mx-auto" viewBox="-156 -80 312 312" role="img" aria-label={`Height against signed distance. Slope at zero ${number(slope)}, second derivative ${number(second)}.`}>
            {[-2, -1, 0, 1].map(z => <g key={z} transform={`translate(0 ${-62 * z})`}>
              <path d="M-116 0H116" stroke={z ? 'var(--line)' : 'var(--muted)'} />
              <text x="-125" y="5" fontSize="14" textAnchor="end" fill="var(--muted)">{z}</text>
            </g>)}
            <path d="M0 -62V192" stroke="var(--line)" />
            <path d={`M-116 ${62 * slope}L116 ${-62 * slope}`} stroke="#a24421" strokeWidth="2.5" strokeDasharray="7 4" />
            <path d={profile} stroke="var(--blue)" strokeWidth="4" fill="none" />
            <circle r="5" fill="white" stroke="var(--ink)" strokeWidth="2" />
            <circle cx="116" cy={-62 * end} r="6" fill="var(--blue)" />
            <g textAnchor="middle" fontSize="15" fill="var(--ink)">
              <text x="-116" y="216">−1</text><text y="216">Signed distance</text><text x="116" y="216">+1</text>
            </g>
          </svg>
          <div aria-live="polite">
            <div className="text-[#a24421]">Slope at centre <strong>{number(slope)}</strong></div>
            <div>Second derivative <strong>{number(second)}</strong></div>
          </div>
        </div>
      </div>
      <div className="grid gap-x-7 sm:grid-cols-2 mt-3">
        <label>Angle from x <strong>{angle}°</strong>
          <input type="range" min="-90" max="90" value={angle} onChange={e => setAngle(e.target.valueAsNumber)} />
        </label>
        <label>Diagonal tilt <strong>{number(tilt)}</strong>
          <input type="range" min="-0.5" max="0.5" step="0.05" value={tilt} onChange={e => setTilt(e.target.valueAsNumber)} />
        </label>
      </div>
      <div className="flex flex-wrap gap-x-5">
        {[-45, 0, 45].map((a, i) => <button type="button" key={a} aria-pressed={angle === a} className="text-(--blue) hover:underline aria-pressed:underline underline-offset-4" onClick={() => setAngle(a)}>{['y = −x', 'x axis', 'y = x'][i]}</button>)}
      </div>
      <figcaption>The plane cuts a wire mesh over the unit disc. Follow the blue curve from the hollow centre to the solid dot, one unit away in plan. The dashed tangent gives the starting slope. Height is compressed in both views.</figcaption>
    </figure>
  );
}
