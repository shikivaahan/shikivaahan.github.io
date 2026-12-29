"use client";

import { useState } from "react";
import { apogee, degree, final, inclination, initial, optimum, perigee, split } from "./transfer";
import styles from "./split.module.css";

const rust = "#a33f1c";
const baseline = split(0).total;
const difference = (total: number) => (total - baseline) * 1000;

function Triangle({ name, before, after, turn, burn }: {
  name: string; before: number; after: number; turn: number; burn: number;
}) {
  const start = 260 * before / after;
  const x = 260 * Math.cos(turn * degree);
  const y = -260 * Math.sin(turn * degree);
  return (
    <div>
      <strong>{name} · {turn.toFixed(2)}°</strong>
      <svg viewBox="-10 -140 280 155" role="img" aria-label={`${before.toFixed(3)} km/s before, ${after.toFixed(3)} km/s after, with a ${turn.toFixed(2)} degree turn.`}>
        <path d="M260 0 A260 260 0 0 0 225.167 -130" fill="none" stroke="var(--muted)" strokeDasharray="2 4" />
        <path d={`M0 0 H${start} L${x} ${y} Z`} fill="var(--blue)" opacity=".09" />
        <path d={`M0 0 L${x} ${y}`} stroke="var(--blue)" strokeWidth="2.5" strokeDasharray="6 3" />
        <path d={`M0 0 H${start}`} stroke="var(--ink)" strokeWidth="3" />
        <path d={`M${start} 0 L${x} ${y}`} stroke={rust} strokeWidth="4" />
        <circle r="3" fill="var(--ink)" />
        <circle cx={start} r="4" fill="var(--ink)" />
        <circle cx={x} cy={y} r="5" fill="var(--blue)" />
        <text x="0" y="-119" fill="var(--ink)">In {before.toFixed(3)} km/s</text>
        <text x="0" y="-97" fill="var(--blue)">Out {after.toFixed(3)} km/s</text>
      </svg>
      <strong style={{ color: rust }}>Δv {burn.toFixed(4)} km/s</strong>
    </div>
  );
}

function curve(end: number, bottom: number, top: number, ticks: number[]) {
  const x = (angle: number) => 54 + 222 * angle / end;
  const y = (delta: number) => 116 - 104 * (delta - bottom) / (top - bottom);
  const path = Array.from({ length: 151 }, (_, i) => {
    const angle = end * i / 150;
    return `${x(angle).toFixed(2)},${y(difference(split(angle).total)).toFixed(2)}`;
  }).join(" ");
  return { end, ticks, x, y, path };
}

const plots = [curve(30, -100, 2400, [0, 1000, 2000]), curve(6, -35, 40, [-30, 0, 30])];

export default function Split() {
  const [angle, setAngle] = useState(optimum);
  const { first, second, total } = split(angle);
  const change = difference(total);
  return (
    <figure className={styles.figure}>
      <div className={styles.pair}>
        <Triangle name="Perigee" before={initial} after={perigee} turn={angle} burn={first} />
        <Triangle name="Apogee" before={apogee} after={final} turn={inclination - angle} burn={second} />
      </div>
      <label htmlFor="burn-turn">Turn at perigee: <strong>{angle.toFixed(2)}°</strong></label>
      <input id="burn-turn" type="range" value={Number(angle.toFixed(2))} min={0} max={inclination} step="0.01" onChange={e => setAngle(e.target.valueAsNumber)} />
      <div className={styles.actions}>
        <button onClick={() => setAngle(0)}>All at apogee</button>
        <button onClick={() => setAngle(1)}>Try 1°</button>
        <button onClick={() => setAngle(optimum)}>Best split</button>
      </div>
      <output aria-live="polite">
        <strong>Total Δv {total.toFixed(5)} km/s</strong> · {Math.abs(change).toFixed(2)} m/s {change < 0 ? "below" : change > 0 ? "above" : "from"} the all-apogee cost
      </output>
      <div className={styles.pair}>
        {plots.map(({ end, ticks, x, y, path }) => (
          <div key={end}>
            {end === inclination ? "All splits" : "First six degrees"} · difference in m/s
            <svg viewBox="-12 0 308 144" aria-hidden="true">
              {ticks.map(tick => (
                <g key={tick}>
                  <path d={`M54 ${y(tick)} H276`} stroke={tick ? "var(--line)" : "var(--muted)"} />
                  <text x="47" y={y(tick) + 5} textAnchor="end">{tick > 0 ? "+" : ""}{tick}</text>
                </g>
              ))}
              {[0, end / 3, 2 * end / 3, end].map(tick => (
                <text key={tick} x={x(tick)} y="138" textAnchor="middle">{tick}°</text>
              ))}
              <polyline points={path} fill="none" stroke="var(--blue)" strokeWidth="2.5" />
              {angle <= end && <circle cx={x(angle)} cy={y(change)} r="5" stroke="white" strokeWidth="1.5" fill={rust} />}
            </svg>
          </div>
        ))}
      </div>
      <figcaption>Each triangle has its own scale. The black velocity points right. The dashed blue velocity swings along the dotted arc. The rust segment joins their tips. The plots show the same cost difference against the turn at perigee, with a closer look at the dip near zero.</figcaption>
    </figure>
  );
}
