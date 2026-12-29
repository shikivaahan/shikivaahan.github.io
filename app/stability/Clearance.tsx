"use client";

import { useState } from "react";
import { certRadius, section } from "./region";
import styles from "./clearance.module.css";

const rust = "#a24421";
const xAt = (x: number) => 310 + 3 * x;
const yAt = (y: number) => 140 - 32 * y;
const mm = (y: number) => y.toFixed(3).replace("-", "−");

// Resolve the tight ends with cosine spacing. Both sets are centrally
// symmetric, so a half turn of the upper boundary supplies the lower one.
function outline(certificate: boolean) {
  const edge = certificate ? certRadius : 100;
  const top = Array.from({ length: 161 }, (_, i) => {
    const x = -edge * Math.cos(i * Math.PI / 160);
    const cut = section(x);
    const y = certificate ? cut.certHigh! : cut.high;
    return `${xAt(x).toFixed(3)},${yAt(y).toFixed(3)}`;
  });
  return top.join(" ");
}

const exact = outline(false), ellipse = outline(true);

function Region({ points, color, dashed }: { points: string; color: string; dashed?: boolean }) {
  return (
    <g fill={color} stroke={color} strokeWidth="2.5" strokeDasharray={dashed ? "7 5" : undefined}>
      {[0, 180].map(angle => (
        <g key={angle} transform={`rotate(${angle} 310 140)`}>
          <polygon points={points} stroke="none" fillOpacity="0.13" />
          <polyline points={points} fill="none" vectorEffect="non-scaling-stroke" />
        </g>
      ))}
    </g>
  );
}

export function Clearance() {
  const [x, setX] = useState(0);
  const { low, high, step, certLow, certHigh } = section(x);
  return (
    <figure>
      <strong>Vertical launch displacement (mm)</strong>
      <div className={styles.plot}>
        <div className={styles.ticks}>{[4, 2, 0, -2, -4].map(y => <span key={y} style={{ top: `${100 * yAt(y) / 280}%` }}>{y}</span>)}</div>
        <svg viewBox="0 0 620 280" preserveAspectRatio="none" role="img" aria-label="All launches that stay within 100 mm, with the smaller ellipse certified by the quadratic bound. Both regions slope down from left to right.">
          <path stroke="var(--line)" d="M10 12H610M10 76H610M10 204H610M10 268H610M10 12V268M610 12V268" />
          <path stroke="var(--muted)" d="M10 140H610M310 12V268" />
          <Region points={exact} color="var(--blue)" />
          <Region points={ellipse} color={rust} dashed />
          <path d={`M${xAt(x)} 12V268`} stroke="var(--ink)" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
          <path d={`M${xAt(x)} ${yAt(low)}V${yAt(high)}`} stroke="var(--blue)" strokeWidth="4" vectorEffect="non-scaling-stroke" />
          {certLow !== undefined && certHigh !== undefined && <path d={`M${xAt(x)} ${yAt(certLow)}V${yAt(certHigh)}`} stroke={rust} strokeWidth="7" vectorEffect="non-scaling-stroke" />}
        </svg>
        <div className={styles.ends}><span>−100</span><span>0</span><span>100</span></div>
      </div>
      <label>Horizontal launch displacement · <b>{x} mm</b>
        <input type="range" min={-100} max={100} value={x} onChange={e => setX(e.target.valueAsNumber)} />
      </label>
      <div aria-live="polite">
        <div className={styles.row} style={{ color: "var(--blue)" }}><b>Exact limits</b><span>{mm(low)} to {mm(high)} mm</span></div>
        <div className={styles.row} style={{ color: rust }}><b>Inside ellipse</b><span>{certLow === undefined || certHigh === undefined ? "No launch certified" : `${mm(certLow)} to ${mm(certHigh)} mm`}</span></div>
        At the upper exact limit the displacement reaches 100 mm at step {step}.
      </div>
      <figcaption>Each point is a starting position. The solid boundary allows contact but no overshoot. The dashed ellipse is the largest level set of V that fits inside the stop. Both axes are in millimetres, with the vertical scale enlarged. Limits are rounded to the nearest 0.001 mm.</figcaption>
    </figure>
  );
}
