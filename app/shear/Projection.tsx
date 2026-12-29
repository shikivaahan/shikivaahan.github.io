"use client";

import { useState, type PointerEvent } from "react";
import { project } from "./model";

const blue = "var(--blue)", rust = "#a24421", ink = "var(--ink)";
const unit = 88;

function Arrow({ x, y, color }: { x: number; y: number; color: string }) {
  const length = unit * Math.hypot(x, y);
  if (length < 1e-8) return <circle r="10" stroke={color} strokeWidth="3" fill="none" />;
  const head = Math.min(14, length);
  return (
    <g transform={`rotate(${Math.atan2(y, x) * 180 / Math.PI})`}>
      <path d={`M0 0 H${length - head / 2}`} stroke={color} strokeWidth="4" />
      <path d={`M${length} 0 l${-head} ${head / 2} v${-head} Z`} fill={color} />
    </g>
  );
}

function decimal(n: number) {
  return (Math.abs(n) < 1e-12 ? 0 : n).toFixed(Math.abs(n) < 0.01 && Math.abs(n) > 1e-12 ? 5 : 3);
}

export default function Projection() {
  const [k, setK] = useState(1);
  const [angle, setAngle] = useState(110);
  const { x, y, a, s, work, halfWidth } = project(k, angle);
  const edge = unit * Math.cos(halfWidth), rise = unit * Math.sin(halfWidth);
  const px = unit * work * x, py = unit * work * y;

  function turn(event: PointerEvent<SVGSVGElement | SVGCircleElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - rect.left - rect.width / 2;
    const dy = rect.top + rect.height / 2 - event.clientY;
    if (Math.hypot(dx, dy) > 6) setAngle((Math.round(Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360);
  }

  return (
    <figure>
      <div className="flex flex-wrap justify-center gap-x-5 font-semibold">
        <span>Input x</span><span style={{ color: blue }}>Shear Ax</span>
        <span style={{ color: rust }}>Symmetric Sx</span>
      </div>
      <svg viewBox="-304 -236 608 472" className="mx-auto w-full max-w-[34rem]" role="img"
        aria-label={`Input at ${angle} degrees. Ax ends at (${decimal(a.x)}, ${decimal(a.y)}), Sx at (${decimal(s.x)}, ${decimal(s.y)}). Both project to ${decimal(work)}.`}
        onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) turn(event); }}>
        <g transform="scale(1 -1)">
          <path d="M-298 0H298 M0 -230V230" stroke="var(--line)" strokeWidth="2" />
          <circle r={unit} fill="white" fillOpacity="0.7" stroke="var(--muted)" strokeWidth="1.6" />
          {k >= 2 && [135, 315].map(deg => (
            <g key={deg} transform={`rotate(${deg})`}>
              {k === 2 ? <circle cx={unit} r="6" fill={rust} /> : <>
                <path d={`M0 0 L${edge} ${-rise} A${unit} ${unit} 0 0 1 ${edge} ${rise} Z`} fill={rust} fillOpacity=".18" />
                <path d={`M${edge} ${-rise} A${unit} ${unit} 0 0 1 ${edge} ${rise}`} stroke={rust} strokeWidth="7" fill="none" />
              </>}
            </g>
          ))}
          <path d="M-225 0H225" transform={`rotate(${angle})`} stroke={ink} strokeWidth="1.6" />
          <path d={`M${unit * a.x} ${unit * a.y} L${px} ${py} L${unit * s.x} ${unit * s.y}`}
            fill="none" stroke="var(--muted)" strokeWidth="2.5" strokeDasharray="6 5" />
          <Arrow x={x} y={y} color={ink} />
          <Arrow {...a} color={blue} />
          <Arrow {...s} color={rust} />
          <circle r="3.5" fill={ink} />
          <circle cx={unit * x} cy={unit * y} r="13" stroke={ink} strokeWidth="3" fill="none" />
          <path transform={`translate(${px} ${py})`} d="M0 8L8 0 0 -8 -8 0Z" fill={ink} stroke="white" strokeWidth="2" />
          <circle r={unit} fill="none" stroke="transparent" strokeWidth="88" className="cursor-grab touch-none active:cursor-grabbing"
            onPointerDown={event => { event.currentTarget.ownerSVGElement!.setPointerCapture(event.pointerId); turn(event); }} />
        </g>
      </svg>
      <output className="block text-center">
        <strong>Shared projection: {decimal(work)}</strong>
        <span className="block">Eigenvalues of A: 1, 1 · of S: {(1 + k / 2).toFixed(3)}, {(1 - k / 2).toFixed(3)}</span>
      </output>
      <div className="mt-4 grid gap-x-8 sm:grid-cols-2">
        <label>Shear k <b className="float-right">{k.toFixed(2)}</b>
          <input type="range" min="0" max="3" step="0.05" value={k} onChange={e => setK(e.target.valueAsNumber)} />
        </label>
        <label>Direction of x <b className="float-right">{angle}°</b>
          <input type="range" min="0" max="360" value={angle} onChange={e => setAngle(e.target.valueAsNumber)} />
        </label>
      </div>
      <div className="flex flex-wrap justify-center gap-x-6 text-[var(--blue)] underline underline-offset-4">
        <button type="button" onClick={() => setAngle(135)}>Point at 135°</button>
        <button type="button" onClick={() => setK(2)}>Set k to 2</button>
        <button type="button" onClick={() => { setAngle(110); setK(1); }}>Reset</button>
      </div>
      <figcaption>
        Drag the black ring round the unit circle. The diamond marks the common projection on the line through x.
        {k < 2 ? " Every direction gives a positive reading." : k === 2 ? " The two rust dots mark directions with zero projection. A hollow rust circle at the origin means Sx is zero." : " The rust arcs mark directions with negative projection."}
        {k === 0 && " At zero shear all three arrows coincide."}
      </figcaption>
    </figure>
  );
}
