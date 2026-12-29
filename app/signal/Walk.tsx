"use client";
import { useState } from "react";
import { stripes, walk } from "./transport";
import styles from "./Walk.module.css";

const position = (x: number) => 160 + 28 * x;
const gaussian = Array.from({ length: 201 }, (_, i) => {
  const x = i / 20 - 5;
  return `${position(x)},${Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI)}`;
}).join(" ");

export default function Walk() {
  const [h, setSpacing] = useState(1);
  const [keepSpeed, setSpeed] = useState(false);
  const { n, points, tail, width, reach } = walk(h, keepSpeed);
  const ceiling = keepSpeed ? 1.2 : .5;
  return <figure className={styles.walk}>
    <div className={styles.controls}>
      <label>Spacing
        <select value={h} onChange={e => setSpacing(+e.target.value)}>
          {[1, .5, .25, .125].map(v => <option key={v} value={v}>{v} m</option>)}
        </select>
      </label>
      <label>Keep fixed
        <select value={Number(keepSpeed)} onChange={e => setSpeed(e.target.value === "1")}>
          <option value="0">Spread · D = 0.5 m²/s</option>
          <option value="1">Top speed · 2 m/s</option>
        </select>
      </label>
    </div>
    <div>
      <div className={styles.ruler}><strong>Cloud after one second</strong><span>RMS width: {+width.toFixed(3)} m</span></div>
      <div className={styles.plot}>
        <svg viewBox={`20 0 280 ${ceiling}`} preserveAspectRatio="none" role="img" aria-label={`Density from zero to ${ceiling} per metre. Root mean square width ${width.toFixed(3)} metres. Detector at four metres.`}>
          <g transform={`translate(0 ${ceiling}) scale(1 -1)`}>
            <rect x="272" width="28" height={ceiling} fill="var(--hot)" opacity=".12" />
            <path d={`M272 0V${ceiling}M20 0H300`} stroke="var(--hot)" />
            {points.map(({ x, mass }) => Math.abs(x) <= 5 && <path key={x} stroke={x >= 4 ? 'var(--hot)' : 'var(--blue)'} strokeWidth={Math.min(5, 18*h)} d={`M${position(x)} 0v${mass/h}`} />)}
            <polyline points={gaussian} fill="none" stroke="var(--ink)" vectorEffect="non-scaling-stroke" strokeWidth="2" />
          </g>
        </svg>
        <div>{[-5,-2,0,2,4].map(x => <span className={styles.tick} style={{left:`${10*(x+5)}%`}} key={x}>{x}{x === 4 ? " m" : ""}</span>)}</div>
      </div>
      <div className={styles.ruler}><span>0 to {ceiling} per metre</span><span className={styles.trip}>Detector from +4 m</span></div>
    </div>
    <div>
      <div className={styles.ruler}><strong>All the way right</strong><span>{n} ticks × {h} m = <strong>{reach} m</strong></span></div>
      <div className={styles.plot}>
        <svg viewBox="0 0 320 100" preserveAspectRatio="none" role="img" aria-label={`Fastest path from release to ${reach} metres after one second. ${reach < 4 ? 'Cannot reach detector.' : `First possible arrival at ${4/reach} seconds.`}`}>
          <rect x="80" width="240" height="100" fill="var(--hot)" opacity=".09" />
          <path d="M80 0V100" stroke="var(--hot)" />
          <path d={`M0 100L${reach*20} 0H0Z`} fill="var(--blue)" opacity=".12" />
          <path d="M0 0V100H320" stroke="var(--muted)" fill="none" />
          <path d={`M0 100L${reach*20} 0`} stroke="var(--blue)" strokeWidth="2" />
          {Array.from({length:n+1}, (_,i) => <path key={i} d={`M${i*h*20} ${100-100*i/n}h.001`} stroke="var(--blue)" strokeLinecap="round" strokeWidth={n > 32 ? 3 : 6} />)}
        </svg>
        <div>{[0,4,8,12,16].map(x => <span className={styles.tick} style={{left:`${100*x/16}%`}} key={x}>{x}{x === 16 ? " m" : ""}</span>)}</div>
      </div>
      <div>{reach < 4 ? "No path reaches the detector." : `Earliest possible arrival: ${4/reach} s.`}</div>
    </div>
    <div>Expected at or beyond +4 m per million released:<br />
      <strong className={styles.blue}>Walk: {(tail * 1e6).toFixed(2)}</strong> · Diffusion: 31.67
    </div>
    <figcaption>Above, the stems give probability per site divided by spacing. The black curve always shows diffusion at D = 0.5 m²/s. Below, time runs upwards from release to one second. Each dot is one tick along the fastest path. The shaded detector continues indefinitely to the right in both views.</figcaption>
  </figure>;
}

const bands = [
  ["left", "Half travelling left"], ["right", "Half travelling right"],
  ["sum", "Both halves together"], ["diffusion", "Ordinary diffusion"],
] as const;

export function Stripes() {
  const [distance, set] = useState(50);
  const samples = Array.from({ length: 97 }, (_, i) => stripes(i / 48, distance / 100));
  return <figure className={styles.walk}>
    <label>Distance each half travels: <strong>{distance / 100} wavelengths</strong>
      <input type="range" min="0" max="50" step="1" value={distance} onChange={e => set(+e.target.value)} />
    </label>
    {bands.map(([key,label]) => {
      const excess = +samples[48][key].toFixed(3);
      return <div key={key}>
        <div className={styles.ruler}><strong>{label}</strong><span>At the pin: {excess > 0 && "+"}{excess}</span></div>
        <svg className={styles.strip} viewBox="0 -1.15 96 2.3" preserveAspectRatio="none" role="img" aria-label={`${label}. Relative temperature at an original hot peak: ${excess}.`}>
          {samples.map((v,i) => <rect key={i} x={i-.5} y="-1.15" width="1" height="2.3" fill={v[key] > 0 ? "var(--hot)" : "var(--blue)"} opacity={Math.abs(v[key]) * .7} shapeRendering="crispEdges" />)}
          <path d="M0 0H96M48 -1.15V1.15" stroke="var(--muted)" strokeDasharray="2 2" />
          <path d={samples.map((v,i) => `${i ? "L" : "M"}${i} ${-v[key]}`).join("")} fill="none" stroke="var(--ink)" strokeWidth="1.75" />
          <path d={`M48 ${-samples[48][key]}h.001`} stroke="var(--ink)" strokeWidth="7" strokeLinecap="round" />
        </svg>
      </div>;
    })}
    <figcaption>Two wavelengths, with the pin fixed at a spot that started hot. Above the midline is warm, below it cool. The first two rows add to the third. For comparison the diffusion rate is chosen to leave 1/e of the original contrast at the end. Neither model is a fit to graphite.</figcaption>
  </figure>;
}
