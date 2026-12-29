"use client";

import { useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { measure } from "./measure";
import styles from "./Gate.module.css";

const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const fmt = number.format;

function Trace({ width, phase }: { width: number; phase: number }) {
  const split = width > 8;
  const span = split ? 6 : width;
  const scale = 600 / (span + 3);
  const start = 1.5 * scale;
  const end = 600 - start;
  const marks = [];
  // Keep the two gate boundaries at the same magnification when the middle is cut.
  for (const offset of split ? [0, width - span] : [0]) {
    for (let i = Math.ceil(phase + offset - 1.5); i <= phase + offset + span + 1.5; i++) {
      const x = start + (i - phase - offset) * scale;
      if (split && (offset === 0 ? x > 280 : x < 320)) continue;
      const counted = i > phase && i <= phase + width;
      marks.push(<path key={i} d={`M${x} 32v40`} stroke={counted ? "currentColor" : "var(--muted)"}
        strokeWidth={counted ? 3 : 1.5} vectorEffect="non-scaling-stroke" />);
    }
  }
  return <svg className={styles.trace} viewBox="0 0 600 96" preserveAspectRatio="none" aria-hidden="true">
    <rect x={start} width={end - start} y="14" height="65" fill="currentColor" opacity=".09" />
    <path d={`M${start} 82V14H${end}V82 M0 72H600`} fill="none" stroke="var(--ink)" vectorEffect="non-scaling-stroke" />
    {marks}
    {split && <g>
      <rect x="280" y="8" width="40" height="78" fill="var(--wash)" />
      <path d="M302 8l-14 76M314 8l-14 76" stroke="var(--ink)" vectorEffect="non-scaling-stroke" />
    </g>}
  </svg>;
}

export default function Gate() {
  const figure = useRef<HTMLElement>(null);
  const { progress, playing, play, pause, seek } = usePlayback(figure, 6);
  const [events, setEvents] = useState(8);
  const [gate, setGate] = useState(1000);
  const [periods, setPeriods] = useState(1);
  const m = measure(events, gate, periods, progress);
  return <figure ref={figure} data-animation="encoder-gate">
    <div className={styles.choices}>
      <label>Edges per turn<select value={events} onChange={e => setEvents(+e.target.value)}>
        {[1, 8, 60, 600, 6700].map(n => <option key={n} value={n}>{fmt(n)}</option>)}
      </select></label>
      <label>Gate length<select value={gate} onChange={e => setGate(+e.target.value)}>
        {[100, 500, 1000, 5000, 10000].map(n => <option key={n} value={n}>{n / 1000} ms</option>)}
      </select></label>
      <label>Gaps to time<select value={periods} onChange={e => setPeriods(+e.target.value)}>
        {[1, 10, 100, 400].map(n => <option key={n}>{n}</option>)}
      </select></label>
    </div>
    <div className={styles.measurement}>At 40,000 RPM, an edge arrives every <strong>{Number(m.spacing.toPrecision(4))} µs</strong>.</div>
    <Trace width={m.width} phase={progress} />
    <div className={styles.transport}>
      <button type="button" onClick={playing ? pause : play}>{playing ? "Pause" : "Shift edges"}</button>
      <label>Gate phase · {Math.round(progress * 100)}% of a gap
        <input aria-label="Gate phase in percent of an edge interval" type="range" min="0" max="100" step="any" value={100 * progress} onChange={e => seek(+e.target.value / 100)} />
      </label>
    </div>
    <div className={styles.measurement}>
      <strong>Count: {fmt(m.gated)} RPM</strong>
      <p>{fmt(m.count)} {m.count === 1 ? "edge" : "edges"} inside the gate at {fmt(m.step)} RPM per count.</p>
    </div>
    <div className={styles.measurement}>
      <strong>{fmt(m.short)} ticks: {fmt(m.high)} RPM</strong>
      {m.short !== m.long && <strong className="block">{fmt(m.long)} ticks: {fmt(m.low)} RPM</strong>}
      <p>True interval: {Number(m.span.toPrecision(5))} µs.</p>
    </div>
    <figcaption>The shaded gate counts blue marks, excluding an edge exactly at the start and including one at the end. {m.width > 8 && "The double slash cuts out the middle of the gate. "}Shift the stream by one gap in slow motion. The timer below works independently of the gate and shows all possible readings for a 10 MHz clock.</figcaption>
  </figure>;
}
