"use client";

import { useState } from "react";
import { project } from "./vortex";
import styles from "./vortex.module.css";

// Along each streamline (1-x²)(1-y²) is constant. Parameterise by polar angle.
const curves = [0.22, 0.42, 0.6, 0.75, 0.87, 0.95].map(radius => {
  const points = Array.from({ length: 144 }, (_, i) => {
    const t = Math.PI * i / 72;
    const r = radius * Math.sqrt(2 / (1 + Math.sqrt(1 - (radius * Math.sin(2 * t)) ** 2)));
    return `${(150 * r * Math.cos(t)).toFixed(2)},${(150 * r * Math.sin(t)).toFixed(2)}`;
  });
  return <g key={radius}>
    <polygon points={points.join(" ")} fill="none" vectorEffect="non-scaling-stroke" />
    <path d={`M-5 ${-150 * radius} l9 -4 v8Z`} fill="currentColor" />
  </g>;
});

export default function Vortex() {
  const [n, setN] = useState(2);
  const [a, setA] = useState(1);
  const { cells, fastest, resolved, energy } = project(n, a);
  const h = 300 / n;
  const fraction = (100 * resolved / energy).toFixed(2);

  return <figure className={styles.experiment}>
    <div className={styles.layout}>
      <svg viewBox="-2 -2 304 304" role="img" aria-label={`Vortex spanning ${n * a} cell widths. ${n === 1 ? "The mean velocity vanishes." : "Mean velocities circulate anticlockwise."}`}>
        <rect width="300" height="300" fill="white" />
        <g transform={`translate(150 150) scale(${a})`} color="#a24421" stroke="currentColor">
          {curves}
        </g>
        {cells.map(({ i, j, u, v, speed }) => <g key={`${i}-${j}`} transform={`translate(${(i + .5) * h} ${300 - (j + .5) * h})`}>
          <rect x={-h / 2} y={-h / 2} width={h} height={h} fill="none" stroke="var(--line)" />
          {speed > 0 && <path fill="var(--blue)" stroke="white" strokeWidth="1.25" vectorEffect="non-scaling-stroke"
            transform={`rotate(${-Math.atan2(v, u) * 180 / Math.PI}) scale(${Math.min(80, h * .85)})`}
            d="M-.5 -.075 H.07 V-.25 L.5 0 .07 .25 V.075 H-.5Z" />}
        </g>)}
        {!fastest && <text x="150" y="157" textAnchor="middle" fontSize="21" fill="var(--blue)">0</text>}
      </svg>
      <div>
        <fieldset>
          <legend>Cells along each edge</legend>
          {[1, 2, 4, 8, 16].map(count => <button key={count} type="button" aria-pressed={n === count} onClick={() => setN(count)}>{count}</button>)}
        </fieldset>
        <fieldset>
          <legend>Vortex width / box width</legend>
          {[1, .5, .25].map(width => <button key={width} type="button" aria-pressed={a === width} onClick={() => setA(width)}>{width === 1 ? "1" : `1/${1 / width}`}</button>)}
        </fieldset>
        <div className={styles.result} role="status">
          <div>Peak speed ×{1 / a} · Energy ×{a}</div>
          <strong>Grid captures {fraction}%</strong>
          <div className={styles.track}><div style={{ width: `${fraction}%` }} /></div>
          Fastest cell mean: {fastest.toFixed(3)}
        </div>
      </div>
    </div>
    <figcaption>Brown curves follow the flow through the middle of the box. Blue arrows show directions only, from cell averages in the layer just above the midplane. The energy comparison uses every layer. Multipliers refer to the full-width vortex; speeds use model units.</figcaption>
  </figure>;
}
