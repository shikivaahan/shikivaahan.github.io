"use client";

import { useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { duration, exactPressure, simulate, targetDrag } from "./characteristics";
import styles from "./Pipe.module.css";

function path(segments: number, sample: (fraction: number) => number) {
  let points = "";
  for (let i = 0; i <= segments; i++) {
    const x = i / segments;
    points += `${16 + x * 368},${(-sample(x) * 50).toFixed(3)} `;
  }
  return points;
}

function at(values: Float64Array, step: number) {
  const i = Math.floor(step);
  return values[i] + (step - i) * (values[Math.ceil(step)] - values[i]);
}

function error(value: number) {
  return value < 0.005 ? "<0.005" : value.toFixed(2);
}

export default function Pipe() {
  const figure = useRef<HTMLElement>(null);
  const { progress, playing, pause, play, seek } = usePlayback(figure, 24, { poster: 0.39 });
  const [cells, setCells] = useState(8);
  const [courant, setCourant] = useState(0.5);
  const [drag, setDrag] = useState(0.05);
  const [harmonic, setHarmonic] = useState(1);
  const run = useMemo(() => {
    const result = simulate(cells, courant, drag, harmonic);
    const sign = Math.sin(result.w);
    const steps = result.pressure.length - 1;
    return {
      ...result,
      trace: path(steps, x => sign * result.pressure[Math.round(x * steps)]),
      target: path(576, x => sign * exactPressure(result.w, targetDrag, duration * x)),
    };
  }, [cells, courant, drag, harmonic]);
  const t = duration * progress;
  const p = at(run.pressure, t / run.dt);
  const u = at(run.velocity, t / run.dt);
  const target = exactPressure(run.w, targetDrag, t);
  const valve = Math.sin(run.w);
  const cursor = 16 + 368 * progress;
  const value = (amplitude: number) => (100 * amplitude * valve).toFixed(1);

  return (
    <figure ref={figure} data-animation="hammer-pipe" className={styles.lab}>
      <div className={styles.options}>
        <label>Pipe divisions<select value={cells} onChange={e => setCells(+e.target.value)}>
          {[8, 16, 32, 64, 128].map(n => <option key={n}>{n}</option>)}
        </select></label>
        <label>Travel per step<select value={courant} onChange={e => setCourant(+e.target.value)}>
          <option value={0.5}>Half a cell</option><option value={1}>One cell</option>
        </select></label>
        <label>Drag rate (1/s)<select value={drag} onChange={e => setDrag(+e.target.value)}>
          <option value={0}>0 · none</option><option value={0.05}>0.05 · weak</option><option value={0.2}>0.20 · target</option>
        </select></label>
        <label>Pipe mode<select value={harmonic} onChange={e => setHarmonic(+e.target.value)}>
          <option value={1}>Long wave</option><option value={3}>Short wave</option>
        </select></label>
      </div>
      <div className={styles.line}><strong>Pressure change</strong><span>±100 kPa</span></div>
      <svg viewBox="0 0 400 156" role="img" aria-label={`Pressure along the pipe at ${t.toFixed(2)} seconds. Flow near the reservoir is ${(u * 0.1).toFixed(3)} metres per second, positive towards the valve.`}>
        <g transform="translate(0 56)">
          <path d="M16 -50H384 M16 0H384 M16 50H384" stroke="var(--line)" />
          <polyline className={styles.blue} points={path(cells, x => p * Math.sin(run.w * x))} />
          <polyline className={styles.dash} points={path(96, x => target * Math.sin(run.w * x))} />
        </g>
        <g stroke="currentColor" fill="none" strokeWidth="1.5">
          <path d="M16 118H384V146H16 M16 106V153H2V106 M376 116V148 M390 116V148 M383 118V109 M373 109H393" />
          <path d="M3 115H15 M5 120H13" stroke="var(--blue)" />
        </g>
        {Array.from({ length: cells - 1 }, (_, j) => <path key={j} d={`M${16 + 368 * (j + 1) / cells} 146v5`} stroke="var(--muted)" />)}
        {Array.from({ length: 9 }, (_, j) => {
          const x = (j + 0.5) / 9;
          const speed = u * Math.cos(run.w * x);
          return <path key={j} transform={`translate(${16 + 368 * x} 132) scale(${speed} ${Math.min(1, Math.abs(speed) * 4)})`} d="M-17 -1.5H6V-6L17 0 6 6V1.5H-17Z" fill="var(--blue)" />;
        })}
      </svg>
      <div className={styles.line}><span>Reservoir</span><span>Closed valve</span></div>
      <div className={styles.legend}>
        <span>Grid {value(p)} kPa</span><span>Target {value(target)} kPa</span>
      </div>
      <svg viewBox="0 0 400 112" role="img" aria-label="Valve pressure over twelve seconds on the same vertical scale. The moving line marks the time shown above.">
        <g transform="translate(0 56)">
          <path d="M16 -50H384 M16 0H384 M16 50H384 M16 -50V50 M200 -50V50 M384 -50V50" stroke="var(--line)" />
          <polyline className={styles.blue} points={run.trace} />
          <polyline className={styles.dash} points={run.target} />
          <path d={`M${cursor} -55v110`} stroke="currentColor" />
          <circle cx={cursor} cy={-50 * valve * p} r="4" fill="var(--blue)" />
        </g>
      </svg>
      <div className={styles.line}><span>0 s</span><strong>Valve pressure</strong><span>12 s</span></div>
      <div className={styles.play}>
        <button type="button" onClick={playing ? pause : play}>{playing ? "Pause" : progress === 1 ? "Replay" : "Play"}</button>
        <input type="range" min={0} max={duration} step="0.01" value={t} aria-label="Time in seconds" onChange={e => seek(+e.target.value / duration)} />
        <span>{t.toFixed(2)} s</span>
      </div>
      <div className={styles.scores} aria-live="polite">
        <div className={styles.line}>Error against target <strong>{error(run.targetError)} kPa</strong></div>
        <div className={styles.line}>Error against own equations <strong>{error(run.modelError)} kPa</strong></div>
      </div>
      <figcaption>Arrows show the computed flow. Each tick marks a division of the kilometre of pipe. The wave travels {1000 * run.dt} m per step ({1000 * run.dt} ms). Playback runs at half speed, interpolating between steps. Both errors use the whole twelve seconds.</figcaption>
    </figure>
  );
}
