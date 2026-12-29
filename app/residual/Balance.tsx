"use client";

import { useState } from "react";
import { areas, product } from "./model";
import styles from "./balance.module.css";

function signed(n: number) {
  return n === 0 ? "0" : (n > 0 ? "+" : "−") + Math.abs(n).toFixed(5);
}

function Probe({ a, tilted }: { a: number; tilted: boolean }) {
  const { above, below, net } = areas(a, tilted);
  const root = 2 * a;
  function lobe(start: number, end: number) {
    let path = `M${start * 400} 80`;
    for (let i = 1; i < 80; i++) {
      const x = start + (end - start) * i / 80;
      path += ` L${400 * x} ${80 - 580 * product(x, a, tilted)}`;
    }
    return path + ` L${400 * end} 80`;
  }
  return <div className={styles.probe}>
    <div className={styles.line}>
      <span>{tilted ? "Right-biased · 2xφ" : "Symmetric · φ"}</span>
      <strong>Net {signed(net)}</strong>
    </div>
    <svg viewBox="-6 0 412 160" aria-hidden="true">
      <path d="M0 80H400 M0 75v10 M400 75v10" stroke="currentColor" />
      <path d={`M${root * 400} 0v160`} stroke="currentColor" strokeDasharray="3 4" opacity=".6" />
      <path d={lobe(0, root)} fill="var(--blue)" />
      <path d={lobe(root, 1)} fill="#ad482a" />
    </svg>
    <div className={styles.line}>
      <span>Above {signed(above)}</span><span>Below {signed(below)}</span>
    </div>
  </div>;
}

export default function Balance() {
  const [a, setA] = useState(0.25);
  return <figure className={styles.figure}>
    <label>
      <span className={styles.line}>Coefficient a = {a.toFixed(3)}<span>Zero at x = {(2 * a).toFixed(2)}</span></span>
      <input type="range" min="0.2" max="0.35" step="0.005" value={a}
        onChange={event => setA(event.target.valueAsNumber)} />
    </label>
    <div className={styles.actions}>
      <button type="button" onClick={() => setA(0.25)}>Balance φ</button>
      <button type="button" onClick={() => setA(0.3)}>Balance 2xφ</button>
    </div>
    <div aria-live="polite">
      <Probe a={a} tilted={false} />
      <Probe a={a} tilted />
    </div>
    <figcaption>Each curve shows the residual multiplied by the named test, from x = 0 to 1. The dashed line marks where the residual changes sign. Areas are signed and rounded separately. Both plots use the same scale.</figcaption>
  </figure>;
}
