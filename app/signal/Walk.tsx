"use client";
import { useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { front, stripes, walk } from "./transport";
import Playback from "./Playback";
import styles from "./Walk.module.css";

const position = (x: number) => 160 + 28 * x;
const gaussian = Array.from({ length: 201 }, (_, i) => {
  const x = i / 20 - 5;
  return `${position(x)},${Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI)}`;
}).join(" ");

const spacings = [1, .5, .25, .125];

function perMillion(probability: number) {
  const count = probability * 1e6;
  return count > 0 && count < .01 ? count.toExponential(2) : count.toFixed(2);
}

export default function Walk() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 12, { poster: 1 });
  const [h, setSpacing] = useState(.5);
  const [keepSpeed, setSpeed] = useState(false);
  const { rate, tick, speed, arrival } = front(h, keepSpeed, clock.progress);
  const { points, tail, width, reach } = useMemo(() => walk(h, keepSpeed, tick), [h, keepSpeed, tick]);
  const ceiling = Math.max(.5, Math.ceil(10 * points[tick].mass / h) / 10);
  return <figure ref={figure} className={styles.walk} data-animation="signal-front">
    <div className={styles.controls}>
      <label>Spacing
        <select value={h} onChange={e => setSpacing(+e.target.value)}>
          {spacings.map(v => <option key={v} value={v}>{v} m</option>)}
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
      <div className={styles.ruler}><strong>Always right</strong><span className={styles.trip}>Detector from +4 m</span></div>
      <div className={styles.race}>
        {spacings.map(spacing => {
          const lane = front(spacing, keepSpeed, clock.progress);
          const active = spacing === h;
          return <button type="button" key={spacing} aria-pressed={active} onClick={() => setSpacing(spacing)}
            aria-description={`Top speed ${lane.speed} metres per second`}>
            <span>{spacing} m</span>
            <svg viewBox="0 0 320 40" preserveAspectRatio="none" aria-hidden="true">
              <rect x="80" width="240" height="40" fill="var(--hot)" opacity=".09" />
              <path d="M80 0V40" stroke="var(--hot)" />
              <path d="M0 20H320" stroke="var(--line)" />
              <path d={`M0 20H${lane.x * 20}`} stroke="currentColor" strokeWidth="2" />
              <path d={Array.from({length: lane.tick + 1}, (_, i) => `M${20 * spacing * i} 16v8`).join("")} stroke="currentColor" />
              <path d={`M${lane.x * 20} 20h.01`} stroke={lane.x >= 4 ? "var(--hot)" : "currentColor"} strokeWidth={active ? 13 : 9} strokeLinecap="round" />
            </svg>
            <span>{lane.rate} ticks/s</span>
          </button>;
        })}
        <div className={styles.track}>
          {[0, 4, 8, 12, 16].map(m => <span key={m} className={styles.tick} style={{left: `${100*m/16}%`}}>{m}{m === 16 && " m"}</span>)}
        </div>
      </div>
    </div>
    <Playback clock={clock} label="Time since release" value={`${clock.progress.toFixed(3)} s`} steps={128} />
    <div>
      <div className={styles.ruler}>
        <strong className={styles.blue}>Tick {tick} of {rate} · {tick / rate} s</strong>
        <span>RMS width: {+width.toFixed(3)} m</span>
      </div>
      <div className="text-sm text-(--muted)">Black curve: diffusion at 1 s, held fixed</div>
      <div className={styles.plot}>
        <svg viewBox={`20 0 280 ${ceiling}`} preserveAspectRatio="none" role="img" aria-label={`Density from zero to ${ceiling} per metre. Root mean square width ${width.toFixed(3)} metres. Detector at four metres.`}>
          <g transform={`translate(0 ${ceiling}) scale(1 -1)`}>
            <rect x="272" width="28" height={ceiling} fill="var(--hot)" opacity=".12" />
            <path d={`M272 0V${ceiling}M20 0H300`} stroke="var(--hot)" />
            {points.map(({ x, mass }) => Math.abs(x) <= 5 && <path key={x} stroke={x >= 4 ? 'var(--hot)' : 'var(--blue)'} strokeWidth={Math.min(5, 18*h)} d={`M${position(x)} 0v${mass/h}`} />)}
            {reach <= 5 && <path d={`M${position(reach)} 0V${ceiling}M${position(-reach)} 0V${ceiling}`} stroke="var(--muted)" strokeDasharray="4 4" />}
            <polyline points={gaussian} fill="none" stroke="var(--ink)" vectorEffect="non-scaling-stroke" strokeWidth="2" />
          </g>
        </svg>
        <div>{[-5,-2,0,2,4].map(x => <span className={styles.tick} style={{left:`${10*(x+5)}%`}} key={x}>{x}{x === 4 ? " m" : ""}</span>)}</div>
      </div>
      <div className={styles.ruler}><span>0 to {ceiling} per metre</span><span>Reach: {tick} × {h} m = <strong>{reach} m</strong></span></div>
    </div>
    <div className={styles.result}>
      <strong>{reach < 4 ? "Impossible at this tick." : "The detector is within reach."}</strong>{" "}
      At {speed} m/s the first possible arrival is at {arrival} s.
      {arrival <= 1 && <div className={styles.ruler}>
        <button type="button" className={styles.link} onClick={() => clock.seek(arrival - 1 / rate)}>One tick before</button>
        <button type="button" className={styles.link} onClick={() => clock.seek(arrival)}>First possible arrival</button>
      </div>}
      <div>Expected at or beyond +4 m per million at tick {tick}:</div>
      <strong className={styles.blue}>Walk: {perMillion(tail)}</strong>
      {clock.progress === 1 && <span> · Diffusion: 31.67</span>}
    </div>
    <figcaption>Select a row to inspect that walk. Each moving dot takes every step to the right. Short strokes mark completed ticks. Below, the blue stems show probability divided by spacing at the last tick. Dashed lines mark the limits of reach while in view. The black reference curve stays fixed at one second of diffusion with D = 0.5 m²/s. The vertical scale adjusts as the cloud spreads.</figcaption>
  </figure>;
}

const bands = [
  ["left", "Half travelling left"], ["right", "Half travelling right"],
  ["sum", "Both halves together"], ["diffusion", "Ordinary diffusion"],
] as const;

export function Stripes() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 8, { poster: 1 });
  const distance = clock.progress / 2;
  const samples = Array.from({ length: 97 }, (_, i) => stripes(i / 48, distance));
  return <figure ref={figure} className={styles.walk} data-animation="signal-stripes">
    <div className={styles.ruler}>
      <strong>Distance each half travels</strong>
      <button className={styles.link} type="button" onClick={() => clock.seek(.5)}>Stop at cancellation</button>
    </div>
    <Playback clock={clock} label="Distance in wavelengths" value={`${distance.toFixed(2)} λ`} steps={100} />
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
