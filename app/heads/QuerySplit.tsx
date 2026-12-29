"use client";

import { useState } from "react";
import { attention } from "./attention";
import styles from "./queries.module.css";

function Comparison({ t, dense }: { t: number; dense: boolean }) {
  const { first, second, sum, difference } = attention(t, dense);
  return <div className={styles.case}>
    <strong>{dense ? "Project, then split" : "Slice the input"}</strong>
    {[first, second].map(({ query, weightB }, index) => {
      const rule = dense ? (index ? "1 − t" : "1 + t") : (index ? "t" : "1");
      const percent = Math.round(100 * weightB);
      return <div key={rule} className={styles.head}>
        <div>Head {index + 1} <span>q = {rule}{rule !== "1" && ` = ${query.toFixed(1)}`}</span></div>
        <div className={styles.track} aria-hidden="true">
          <div style={{ width: `${100 * weightB}%` }} />
        </div>
        <div><span>A {100 - percent}%</span><b>B {percent}%</b></div>
      </div>;
    })}
    <div>Joined ({first.weightB.toFixed(3)}, {second.weightB.toFixed(3)})</div>
    <div>Mixed ({sum.toFixed(3)}, {difference.toFixed(3)})</div>
  </div>;
}

export default function QuerySplit() {
  const [t, setT] = useState(0);
  return <figure>
    <label className={styles.control}>
      <span>Second coordinate of B: <b>t = {t.toFixed(1)}</b></span>
      <input type="range" min="-2" max="2" step="0.1" value={t}
        onChange={event => setT(event.currentTarget.valueAsNumber)} />
    </label>
    <div className={styles.comparison} aria-live="polite" aria-atomic="true">
      <Comparison t={t} dense={false} />
      <Comparison t={t} dense />
    </div>
    <figcaption>Attention from B to A (grey) and to itself (blue). Each bar totals 100%. The joined pair gives the two heads’ outputs at B. The mixed pair gives their sum and difference, calculated before rounding.</figcaption>
  </figure>;
}
