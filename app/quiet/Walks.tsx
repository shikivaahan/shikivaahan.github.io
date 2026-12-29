"use client";

import { useState } from "react";
import { silence } from "./model";
import styles from "./walks.module.css";

function percent(p: number) {
  if (p > 0 && p < .001) return "<0.1%";
  return `${Number((100 * p).toFixed(1))}%`;
}

export default function Walks() {
  const [prior, setPrior] = useState(50);
  const [a, setA] = useState(0);
  const [b, setB] = useState(100);
  const [walks, setWalks] = useState(4);
  const result = silence(prior / 100, a / 100, b / 100, walks);

  function strip(label: string, miss: number, posterior: number) {
    return <div className={styles.row}>
      <div className={styles.line}>{label}<strong>{percent(posterior)}</strong></div>
      <div className={styles.strip} aria-hidden="true">
        <span style={{ width: `${100 - prior}%` }} />
        <span style={{ width: `${prior * miss}%` }} />
      </div>
    </div>;
  }

  return <figure>
    <div className={styles.controls}>
      {([['Prior presence', prior, setPrior, 5], ['Detection in A', a, setA, 0], ['Detection in B', b, setB, 0]] as const).map(([name, value, set, margin]) => (
        <label key={name}>
          <span className={styles.line}>{name}<strong>{value}%</strong></span>
          <input type="range" min={margin} max={100 - margin}
            step={5} value={value} aria-valuetext={`${value}%`} onChange={e => set(e.target.valueAsNumber)} />
        </label>
      ))}
    </div>
    <div className={styles.line}>
      <strong>Quiet walks: {walks}</strong>
      <div className={styles.buttons}>
        <button type="button" disabled={walks === 0} onClick={() => setWalks(walks - 1)}>Undo</button>
        <button type="button" disabled={walks === 12} onClick={() => setWalks(walks + 1)}>Add walk</button>
      </div>
    </div>
    <div className={styles.key}>
      <span>Absent</span><span>Present, unheard</span><span>Heard</span>
    </div>
    <div aria-live="polite" aria-label="Chance of presence given silence">
      {strip('Before listening', 1, prior / 100)}
      {strip('Fresh conditions each walk', result.independent, result.freshPresence)}
      {strip('One condition throughout', result.shared, result.sharedPresence)}
    </div>
    <figcaption>Each strip starts with the same possible sites. Cross out those where the bird would have been heard. The percentage is the blue share of what remains: the chance of presence given silence. A and B are equally likely. All rates are hypothetical.</figcaption>
  </figure>;
}
