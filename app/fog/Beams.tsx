"use client";

import { useState } from "react";
import { beam, source, layer, span } from "./beam";

const y = (height: number) => 86 - 42 * height;
const left = 18;
const right = 382;

function Section({ name, height, extinction }: { name: string; height: number; extinction: number }) {
  const { fraction, length, transmission } = beam(height, extinction);
  const exit = left + (right - left) * fraction;
  const top = y(layer);
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <strong>{name}</strong>
        <span>{length.toFixed(1)} m in mist · <strong>{(100 * transmission).toFixed(1)}% through</strong></span>
      </div>
      <svg viewBox="0 0 400 94" width="100%" aria-hidden="true">
        <rect y={top} width="400" height={86 - top} fill="#95b4dc" opacity={extinction * 8} />
        <path d={`M0 ${top} H400`} stroke="#6988ac" strokeDasharray="2 4" />
        <path d="M0 86H400" stroke="var(--ink)" />
        <path d={`M${left} 86V${y(source)} M${right} 86V${y(height)}`} stroke="var(--ink)" strokeWidth="2" />
        <line x1={left} y1={y(source)} x2={right} y2={y(height)} stroke="var(--muted)" strokeDasharray="5 4" strokeWidth="2" />
        <line x1={left} y1={y(source)} x2={exit} y2={y(Math.min(height, layer))} stroke="var(--blue)" strokeWidth="3" />
        <circle cx={left} cy={y(source)} r="5" fill="#a24421" />
        <rect x={right - 5} y={y(height) - 5} width="10" height="10" fill="var(--ink)" />
      </svg>
    </div>
  );
}

export default function Beams() {
  const [height, setHeight] = useState(1.8);
  const [double, setDouble] = useState(false);
  return (
    <figure>
      <div className="grid gap-3" aria-live="polite">
        <Section name="Edge" height={height} extinction={double ? 0.1 : 0.05} />
        <Section name="Centre" height={source} extinction={0.05} />
      </div>
      <label className="block mt-4">
        <span className="flex justify-between">Edge receiver height <strong>{height.toFixed(1)} m</strong></span>
        <input className="w-full h-10 accent-[var(--blue)]" type="range" min={source} max={1.8} step={0.1} value={height} aria-valuetext={`${height.toFixed(1)} metres`} onChange={e => setHeight(e.target.valueAsNumber)} />
      </label>
      <label className="flex gap-3 items-center min-h-11">
        <input type="checkbox" checked={double} onChange={e => setDouble(e.target.checked)} />
        Double the extinction at the edge
      </label>
      <figcaption>
        Idealised side views, stretched vertically. The lamp and receiver are {span} m apart horizontally. Solid blue marks the part of each ray inside the {layer} m layer. The percentage compares direct light with a clear path at the same angle and distance.
      </figcaption>
    </figure>
  );
}
