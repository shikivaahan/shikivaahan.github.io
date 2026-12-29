"use client";

import { useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import Playback from "../contracts/Playback";
import { projection } from "./bounds";

function units(value: number) {
  return Number(value.toFixed(4)) + "D";
}

export default function Projection() {
  const [e, setE] = useState(1);
  const [radius, setRadius] = useState(4);
  const [rounding, setRounding] = useState(1);
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 8, { poster: 1 });
  // A half-percent frame gives exact decimal labels for these dyadic budgets.
  const t = Math.round(clock.progress * 200) / 200;
  const { p, w, shear, independent, shared } = projection(e, radius, rounding, t);
  const x = p ? 84 : 0;
  const scale = 104 / (w + 1.5 * p || 1);
  const box = scale * independent;
  const band = scale * shared;
  const right = scale * (w - shear * p);
  const inner = right - 2 * scale * rounding;
  const residual = t === 0 ? "B" : "B − " + Number(shear.toFixed(4)) + "A";
  return (
    <figure ref={figure} data-animation="shared-line-error">
      <div className="flex flex-wrap gap-3">
        <label className="grid gap-1">
          Input radius e
          <select value={e} onChange={event => setE(+event.target.value)}>
            {[0, 0.5, 1, 2].map(value => <option key={value} value={value}>{units(value)}</option>)}
          </select>
        </label>
        <label className="grid gap-1">
          Line radius R
          <select value={radius} onChange={event => setRadius(+event.target.value)}>
            <option value={4}>General · 4D</option>
            <option value={0}>Exact · 0</option>
          </select>
        </label>
        <label className="grid gap-1">
          Final multiply
          <select value={rounding} onChange={event => setRounding(+event.target.value)}>
            <option value={1}>Allow D</option>
            <option value={0}>Ideal · no rounding</option>
          </select>
        </label>
      </div>
      <div className="mt-5 flex flex-wrap justify-between gap-x-4">
        <span>Line error A = p − 2x</span>
        <strong>|A| ≤ {units(p)}</strong>
      </div>
      <div className="flex flex-wrap justify-between gap-x-4">
        <span>Slope error B = w − 3x</span>
        <strong>|B| ≤ {units(w)}</strong>
      </div>
      <div className="mx-auto max-w-[28rem]">
        <svg viewBox="0 -18 318 298" className="w-full" aria-hidden="true" fontSize="13" fill="currentColor">
          <g transform="translate(105 136)">
            <text y="-116" textAnchor="middle">{residual}</text>
            <g textAnchor="middle" fontSize="12">
              <text x="123" y="-132">Apart</text>
              <text x="183" y="-132" fill="var(--blue)">Shared</text>
              <text x="123" y="-116">{units(independent)}</text>
              <text x="183" y="-116" fill="var(--blue)">{units(shared)}</text>
            </g>
            <path d="M-96 0H193 M0 -110V110" stroke="var(--muted)" />
            <path d={`M${-x} ${-box} L${x} ${-right} V${box} L${-x} ${right}Z`}
              fill="var(--ink)" fillOpacity="0.065" stroke="var(--ink)" strokeWidth="1.5" />
            <path d={`M${-x} ${inner} L${x} ${-band} V${-inner} L${-x} ${band}Z`}
              fill="var(--blue)" fillOpacity="0.32" stroke="var(--blue)" strokeWidth="2.5" />
            {[1, -1].map(sign => (
              <g key={sign}>
                <path d={`M${-sign*x} ${-sign*box}H129`} stroke="var(--ink)" strokeDasharray="2 3" />
                <path d={`M${sign*x} ${-sign*band}H174`} stroke="var(--blue)" strokeDasharray="4 3" />
                <circle cx={-sign*x} cy={-sign*box} r="3.5" />
                <circle cx={sign*x} cy={-sign*band} r="3.5" fill="var(--blue)" />
              </g>
            ))}
            <path d={`M129 ${-box}V${box}`} stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" />
            <path d={`M174 ${-band}V${band}`} stroke="var(--blue)" strokeWidth="6" strokeLinecap="round" />
            <g textAnchor="middle" transform="translate(0 132)">
              {p !== 0 && <><text x={-x}>−{units(p)}</text><text x={x}>+{units(p)}</text></>}
              <text>A</text>
            </g>
          </g>
        </svg>
      </div>
      <div>Subtract {Number((t * 100).toFixed(1))}% of 1.5A from B</div>
      <Playback clock={clock} stages={["Original", "Quarter", "Half", "Three quarters", "Full"]} label="Fraction of 1.5A subtracted" valueText={`Subtract ${Number((t*100).toFixed(1))}%`} />
      <div aria-live={clock.playing ? "off" : "polite"} aria-atomic="true" className="grid gap-1 border-t border-(--line) mt-3 pt-3">
        <div className="flex flex-wrap justify-between gap-x-2">
          <span>Errors taken apart</span><strong>|{residual}| ≤ {units(independent)}</strong>
        </div>
        <div className="flex flex-wrap justify-between gap-x-2 text-(--blue)">
          <span>Same p in both</span><strong>|{residual}| ≤ {units(shared)}</strong>
        </div>
      </div>
      <figcaption>
        Play from the start to see the original rectangle and the blue strip it encloses.
        As each column shifts, it loses the error carried through from the line. Read the
        vertical spans on the right: at 100%, only the last rounding remains in blue.
        The shapes show what the bounds allow, not which errors occur. Each axis
        fits the chosen budgets and stays fixed as you slide.
      </figcaption>
    </figure>
  );
}
