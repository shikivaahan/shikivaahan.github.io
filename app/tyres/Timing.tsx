"use client";

import { useState } from "react";
import { stint } from "./model";
import styles from "./Timing.module.css";

const level = stint(0);
const early = stint(300);
const y = (gap: number) => 145 - gap / 4;
const x = (lap: number) => 42 + 14 * lap;
const seconds = (time: number) => (Math.abs(time) / 100).toFixed(2);

function order(gap: number) {
  if (!gap) return "Level";
  return `${gap > 0 ? "Soft" : "Medium"} by ${seconds(gap)} s`;
}

export default function Timing() {
  const [headStart, setHeadStart] = useState(false);
  const [lap, setLap] = useState(11);
  const { laps, catchLap } = headStart ? early : level;
  const { before, change, gap } = laps[lap - 1];

  return (
    <figure className={styles.timing}>
      <label className={styles.start}>
        <input type="checkbox" checked={headStart} onChange={e => setHeadStart(e.target.checked)} />
        Give Soft a 3 s head start
      </label>
      <svg viewBox="0 0 448 280" role="img" aria-label={`Soft’s lead in seconds after each lap. It peaks at ${seconds(laps[10].gap)} seconds on laps 10 and 11. Medium first finishes level or ahead on lap ${catchLap}.`}>
        <rect x={x(lap) - 7} y="6" width="14" height="248" fill="var(--blue)" opacity=".1" />
        {[500, 300, 100, 0, -100, -300].map(value => (
          <g key={value}>
            <text x="37" y={y(value) + 5} textAnchor="end">{value > 0 ? "+" : ""}{value / 100} s</text>
            <path d={`M42 ${y(value)}h397`} stroke={value ? "var(--line)" : "var(--muted)"} />
          </g>
        ))}
        {laps.map(row => (
          <g key={row.lap}>
            <path d={`M${x(row.lap) - 14} ${y(row.before)}h14`} stroke="var(--muted)" strokeDasharray="2 2" />
            <path d={`M${x(row.lap)} ${y(row.before)}V${y(row.gap)}`} strokeWidth="9" stroke={row.change > 0 ? "var(--blue)" : "#a33f1c"} />
            <path d={`M${x(row.lap) - 5} ${y(row.gap)}h10`} stroke="var(--ink)" strokeWidth="1.5" />
          </g>
        ))}
        <circle cx={x(lap)} cy={y(gap)} r="6" stroke="var(--ink)" strokeWidth="2.5" fill="white" />
        <text x="4" y="272">Lap</text>
        {[1, 5, 11, 16, 21, 27].map(n => <text key={n} x={x(n)} y="272" textAnchor="middle">{n}</text>)}
      </svg>
      <div className={styles.controls}>
        <label htmlFor="tyres-lap">Lap {lap}</label>
        <input id="tyres-lap" type="range" min="1" max={laps.length} value={lap} onChange={e => setLap(Number(e.target.value))} />
      </div>
      <dl className={styles.times} aria-live="polite">
        <div><dt>Before lap {lap}</dt><dd>{order(before)}</dd></div>
        <div><dt>Quicker that lap</dt><dd>{change ? order(change) : "Same time"}</dd></div>
        <div><dt>At the line</dt><dd>{order(gap)}</dd></div>
      </dl>
      <div className={styles.actions}>
        <button disabled={lap === 1} onClick={() => setLap(lap - 1)}>Previous lap</button>
        <button disabled={lap === laps.length} onClick={() => setLap(lap + 1)}>Next lap</button>
        {catchLap && <button onClick={() => setLap(catchLap)}>First tie or Medium lead</button>}
      </div>
      <figcaption>Each step adds one lap’s gain to Soft’s lead. Blue steps go up for Soft, rust steps go down for Medium. The ring marks the gap at the line. Try switching the head start on and off at lap 21.</figcaption>
    </figure>
  );
}
