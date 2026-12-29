"use client";

import { useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { duration, response } from "./response";
import styles from "./StepTrace.module.css";

const baseline = response(0);
type Sample = (typeof baseline.samples)[number];
const speed = (x: number) => 158 - 80 * x;
const effort = (u: number) => 112 - 26 * u;

function path(samples: Sample[], key: keyof Sample, scale: (n: number) => number) {
  return "M" + samples.map((s, i) => `${600 * i / (samples.length - 1)},${scale(s[key]).toFixed(2)}`).join(" L");
}
const comparison = path(baseline.samples, "x", speed);

export default function StepTrace() {
  const figure = useRef<HTMLElement>(null);
  const { progress, playing, play, pause, seek } = usePlayback(figure, 12, { poster: 1 / duration });
  const [gain, setGain] = useState(2);
  const [limit, setLimit] = useState(0);
  const run = useMemo(() => {
    const { samples, peak } = response(gain, limit || Infinity);
    return { samples, peak, velocity: path(samples, "x", speed),
      applied: path(samples, "applied", effort), demand: path(samples, "demand", effort) };
  }, [gain, limit]);
  const index = Math.round(progress * (run.samples.length - 1));
  const fraction = index / (run.samples.length - 1);
  const cursor = 600 * fraction;
  const s = run.samples[index];
  return <figure ref={figure} data-animation="feedforward-step" className={styles.scope}>
    <div className={styles.controls}>
      <label>Feedforward f = {gain.toFixed(1)}
        <input type="range" min="0" max="4" step="0.1" value={gain} onChange={e => setGain(+e.target.value)} />
      </label>
      <label>Actuator limit
        <select value={limit} onChange={e => setLimit(+e.target.value)}>
          <option value="0">Unlimited</option><option value="2.5">±2.5</option><option value="1.5">±1.5</option>
        </select>
      </label>
    </div>
    <div className={styles.row}><strong>Speed {s.x.toFixed(2)}</strong><span>Peak overshoot {((run.peak - 1) * 100).toFixed(1)}%</span></div>
    <div className={styles.plot}>
      <svg viewBox="0 0 600 168" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 78H600 M0 158H600" stroke="var(--line)" />
        <path d={`${run.velocity} L600 78 H0 Z`} fill="var(--blue)" opacity=".11" stroke="none" />
        <path d={comparison} stroke="var(--muted)" strokeDasharray="5 4" strokeWidth="2" />
        <path d={run.velocity} stroke="var(--blue)" strokeWidth="2.5" />
        <path d={`M${cursor} 0V168`} stroke="var(--ink)" />
      </svg>
      <span style={{ top: `${100 * speed(1) / 168}%` }}>1</span><span style={{ top: `${100 * speed(0) / 168}%` }}>0</span>
    </div>
    <div className={styles.row}><strong>Applied {s.applied.toFixed(2)}</strong><span>Requested {s.demand.toFixed(2)}</span></div>
    <div className={styles.plot}>
      <svg viewBox="0 0 600 128" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 8H600 M0 112H600" stroke="var(--line)" />
        <path d={run.applied} stroke="var(--blue)" strokeWidth="2.5" />
        <path d={run.demand} stroke="var(--ink)" strokeWidth="1.5" strokeDasharray="4 5" />
        <path d={`M${cursor} 0V128`} stroke="var(--ink)" />
      </svg>
      <span style={{ top: "6.25%" }}>4</span><span style={{ top: "87.5%" }}>0</span>
    </div>
    <div className={styles.axis}><span>0</span><span>2</span><span>4</span><span>6</span><span>8 s</span></div>
    <div className={styles.controls}>
      <button type="button" onClick={playing ? pause : play}>{playing ? "Pause" : progress === 1 ? "Replay" : "Play step"}</button>
      <label>Time {(duration * fraction).toFixed(2)} s
        <input type="range" min="0" max={run.samples.length - 1} value={index} aria-label="Time" aria-valuetext={`${(duration * fraction).toFixed(2)} seconds`} onChange={e => seek(+e.target.value / (run.samples.length - 1))} />
      </label>
    </div>
    <div>Accumulated error z = <strong>{s.z.toFixed(3)}</strong>{s.demand !== s.applied && " · actuator clipped"}</div>
    <figcaption>Simulated unit step. The upper dashed curve always shows zero feedforward without limits. Shading measures the gap to the target. Below, the dashed request separates from the blue input only when the actuator clips.</figcaption>
  </figure>;
}
