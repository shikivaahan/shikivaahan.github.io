"use client";

import { useMemo, useState } from "react";
import { samples } from "./prefix";
import styles from "./angles.module.css";

type Cell = ReturnType<typeof samples>["cells"][number];

function Areas({ cells, index, field, mean }: {
  cells: Cell[]; index: number; field: "direct" | "running"; mean: number;
}) {
  const selected = cells[index];
  const title = field === "direct" ? "Given angle" : "Running angle";
  const theta = field === "direct" ? selected.angle : selected.prefix;
  const x = 600 * (selected.start + selected.width / 2);
  return (
    <div className={styles.area}>
      <div className={styles.row}><strong>{title}</strong><span>Mean {mean.toFixed(5).replace(/^-0\.00000$/, "0.00000")}</span></div>
      <div className={styles.axes}>
        <div aria-hidden="true"><span>+1</span><span>0</span><span>−1</span></div>
        <svg viewBox="0 0 600 180" preserveAspectRatio="none" role="img" aria-label={`${title}, rectangles with area equal to each weighted contribution. Point ${index + 1} has height ${selected[field].toFixed(5)}.`}>
          <path d="M0 10H600M0 170H600" stroke="var(--line)" />
          {cells.map((c, i) => (
            <rect key={i} x={600 * c.start} width={600 * c.width} y={90 - 80 * Math.max(c[field], 0)} height={80 * Math.abs(c[field])}
              fill={c[field] > 0 ? "var(--blue)" : "#a24421"} fillOpacity={index === i ? 1 : 0.48}
              stroke="var(--wash)" strokeWidth={cells.length > 32 ? 0.5 : 1.5} />
          ))}
          <path d="M0 90H600" stroke="var(--ink)" />
          <path d={`M${x} 0V180`} stroke="var(--ink)" strokeDasharray="3 4" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className={styles.row}><span>{(theta / Math.PI).toFixed(4)}π radians</span><span>Cosine {selected[field].toFixed(4)}</span></div>
    </div>
  );
}

export function Angles() {
  const [n, setN] = useState(8);
  const [reverse, setReverse] = useState(false);
  const [index, setIndex] = useState(3);
  const { cells, correct, altered } = useMemo(() => samples(n, reverse), [n, reverse]);
  return (
    <figure>
      <div className={styles.row}>
        <label>Start with <select value={reverse ? "large" : "small"} onChange={e => setReverse(e.target.value === "large")}>
          <option value="small">Small angles</option><option value="large">Large angles</option>
        </select></label>
        <label>Points <select value={n} onChange={e => {
          const next = Number(e.target.value);
          setIndex(Math.floor((index + 0.5) * next / n));
          setN(next);
        }}>{[8, 32, 128].map(value => <option key={value}>{value}</option>)}</select></label>
      </div>
      <Areas cells={cells} index={index} field="direct" mean={correct} />
      <Areas cells={cells} index={index} field="running" mean={altered} />
      <label>
        <span className={styles.row}><strong>Point {index + 1} of {n}</strong><span>{(100 * cells[index].width).toFixed(2)}% of weight</span></span>
        <input type="range" min={1} max={n} value={index + 1} onChange={e => setIndex(e.target.valueAsNumber - 1)} />
      </label>
      <div aria-live="polite">After this point the loop has used {(100 * (cells[index].start + cells[index].width)).toFixed(2)}% of the weight and reached a running angle of {(cells[index].prefix / Math.PI).toFixed(4)}π.</div>
      <figcaption>Read from left to right. Width is each point’s share of the total weight, height its cosine at x = 0. The mean is the area above zero minus the area below. Reverse the order: only the top picture turns into its mirror image.</figcaption>
    </figure>
  );
}
