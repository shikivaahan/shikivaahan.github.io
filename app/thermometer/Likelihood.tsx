"use client";

import { useState } from "react";
import { equilibrium } from "./model";
import styles from "./thermometer.module.css";

const percent = (p: number) => `${(100 * p).toFixed(2)}%`;
const rust = "#923a1a";
const presets = [["Independent fit", 675], ["Graph fit", 792], ["Saved setting", 1010]] as const;
const likelihood = Array.from({ length: 201 }, (_, i) => {
  const p = equilibrium(0.45 + i / 200).probabilities[3];
  return `${i / 2},${100 - 400 * p}`;
}).join(" ");

export default function Likelihood() {
  const [setting, setSetting] = useState(1010);
  const t = setting / 1000;
  const { probabilities: p, mean, tail } = equilibrium(t);
  const bins = p.slice(0, 20);
  bins.push(p.slice(20).reduce((a, b) => a + b, 0));
  return (
    <figure>
      <div className="flex justify-between flex-wrap gap-x-3">
        <strong>Chance of exactly three</strong>
        <strong style={{ color: rust }}>{percent(p[3])}</strong>
      </div>
      <div className={styles.curve} aria-hidden="true">
        <svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
          <polyline points={likelihood} stroke={rust} fill="none" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <span style={{ left: `${(t - 0.45) * 100}%`, height: `${p[3] * 400}%` }} />
      </div>
      <label className="block">
        <input type="range" min={450} max={1450} value={setting} aria-valuetext={t.toFixed(3)} onChange={e => setSetting(e.target.valueAsNumber)} />
        <span className="flex justify-between"><span aria-hidden="true">0.45</span><strong>Temperature {t.toFixed(3)}</strong><span aria-hidden="true">1.45</span></span>
      </label>
      <div className="flex flex-wrap justify-center gap-x-5 my-2">
        {presets.map(([label, value]) => <button type="button" key={label} className={styles.link} onClick={() => setSetting(value)}>{label} · {(value / 1000).toFixed(3)}</button>)}
      </div>
      <strong>Disagreements in one equilibrium draw</strong>
      <div className={styles.bars} aria-hidden="true">
        {bins.map((mass, i) => (
          <div key={i} style={{ height: `${mass / 0.7 * 100}%`, background: i === 3 ? rust : "var(--blue)" }}>
            {[0, 3, 8, 12, 16, 20].includes(i) && <span>{i === 20 ? "20+" : i}</span>}
          </div>
        ))}
        <i style={{ left: `${100 * (mean + 0.5) / bins.length}%` }} />
      </div>
      <div role="status">
        Mean: <strong>{mean.toFixed(3)}</strong> disagreements. Exactly three: <strong style={{ color: rust }}>{percent(p[3])}</strong>. Three or fewer: <strong>{percent(tail)}</strong>.
      </div>
      <figcaption>
        Slide the temperature until the dashed mean line runs through the centre of bar 3. Its height traces the curve above. Both plots use the saved graph, even at the independent estimate. Scales start at zero and stay fixed: 25% at the top of the curve plot, 70% for the bars. The last bar groups all counts from 20 up.
      </figcaption>
    </figure>
  );
}
