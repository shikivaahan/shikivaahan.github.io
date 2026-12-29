"use client";

import { useState } from "react";
import { edges, walk } from "./model";
import styles from "./thermometer.module.css";

const points: Record<number, [number, number]> = {
  24: [130, 22], 40: [130, 178], 14: [24, 22], 26: [24, 178],
  39: [238, 22], 50: [296, 100], 51: [238, 178],
};
const locations = ["Shared", "Upper left", "Left", "Lower left", "Upper right", "Upper diagonal", "Lower diagonal", "Lower right"];

export default function Parity() {
  const [mask, setMask] = useState(1);
  const { loops, signs } = walk(mask);
  const possible = loops.every(n => n % 2 === 0);
  return (
    <figure>
      <strong>Can all seven accounts take a consistent sign?</strong>
      <div>Switch an edge between agreement (=) and disagreement (≠).</div>
      <div className={styles.loops}>
        <svg aria-hidden="true" viewBox="0 0 320 200">
          {edges.map(([u, v], i) => {
            const [x1, y1] = points[u], [x2, y2] = points[v];
            const flip = mask & (1 << i);
            return <line key={i} {...{ x1, x2, y1, y2 }} stroke={flip ? "#923a1a" : "var(--blue)"} strokeDasharray={flip ? "5 3" : undefined} strokeWidth="2" />;
          })}
          {Object.entries(points).map(([id, [x, y]]) => (
            <g key={id} transform={`translate(${x} ${y})`}>
              <circle r="13" fill="white" stroke="var(--ink)" />
              <path d={signs[+id] > 0 ? "M-6 0H6M0 -6V6" : "M-6 0H6"} stroke="var(--ink)" strokeWidth="2" />
            </g>
          ))}
        </svg>
        {edges.map(([u, v], i) => {
          const [a, b] = points[u], [c, d] = points[v];
          const flip = Boolean(mask & (1 << i));
          return (
            <button key={i} type="button" className={styles.edge}
              style={{ left: `${(a + c) / 6.4}%`, top: `${(b + d) / 4}%` }}
              aria-label={`${locations[i]} edge, accounts ${u} and ${v}: disagree`}
              aria-pressed={flip} onClick={() => setMask(mask ^ (1 << i))}>
              <span>{flip ? "≠" : "="}</span>
            </button>
          );
        })}
        {loops.map((n, i) => (
          <div aria-hidden="true" key={i} className={styles.count} style={{ left: i ? "66%" : "24%", color: n % 2 ? "#923a1a" : "var(--blue)" }}>
            <strong>{n} {n === 1 ? "flip" : "flips"}</strong>
            <br />{n % 2 ? "odd" : "even"}
          </div>
        ))}
      </div>
      <div role="status">
        <span className="sr-only">Left: {loops[0]} flips. Right: {loops[1]} flips. </span>
        <strong>{possible ? "Yes. All three routes agree." : "No. The bottom sign is in dispute."}</strong>{" "}
        Starting at + on top, the middle edge gives {signs[40] > 0 ? "+" : "−"}.
        The left path gives {loops[0] % 2 ? (signs[40] > 0 ? "−" : "+") : (signs[40] > 0 ? "+" : "−")} and the right gives {loops[1] % 2 ? (signs[40] > 0 ? "−" : "+") : (signs[40] > 0 ? "+" : "−")}.
      </div>
      <button className={styles.link} type="button" onClick={() => setMask(1)}>Reset to one shared disagreement</button>
      <figcaption>
        Two loops from the saved graph, drawn apart from the rest. Try keeping the shared disagreement and adding one on each side. The two loops can both close with just three disagreements between them. The full graph still has five more loops to check.
      </figcaption>
    </figure>
  );
}
