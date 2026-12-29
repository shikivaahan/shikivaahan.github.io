"use client";

import { useState } from "react";
import { compare, type State } from "./motion";
import styles from "./bench.module.css";

const rust = "#a24421";
const fmt = (x: number) => x.toFixed(5).replace("-", "−");
const signed = (x: number) => (x > 0 ? "+" : "") + fmt(x);
const time = (t: number) => Number(t.toFixed(5));

function Spring({ start, end, color }: { start: number; end: number; color: string }) {
  const turns = 10;
  const pitch = (end - start - 20) / turns;
  // One turn seen slightly obliquely. The end wires meet the block faces.
  const turn = `c-10 -22 ${pitch / 2 - 10} -22 ${pitch / 2} 0 c10 22 ${pitch / 2 + 10} 22 ${pitch / 2} 0 `;
  return <path d={`M${start} 57h10 ${turn.repeat(turns)}H${end}`} stroke={color} strokeWidth="3" />;
}

function Block({ x, v }: { x: number; v: number }) {
  const length = 57 * Math.abs(v);
  const head = Math.min(10, length);
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="-24" y="33" width="48" height="48" rx="4" strokeWidth="2.5" stroke="var(--ink)" fill="white" />
      <path d="M-20 74H20" stroke="var(--line)" strokeWidth="6" />
      <circle cy="57" r="5" fill="var(--ink)" />
      <g transform={`translate(0 15) scale(${Math.sign(v)} 1)`}>
        <path d={`M0 0H${length}m${-head} ${-0.7 * head}L${length} 0l${-head} ${0.7 * head}`} stroke="var(--blue)" strokeWidth="3.5" strokeLinejoin="round" />
      </g>
    </g>
  );
}

function Rig({ state, title }: { state: State; title: string }) {
  const { left, right, extension, kinetic, outer, middle, total } = state;
  const a = 216 + 95 * left.x, b = 444 + 95 * right.x;
  const accent = extension === 0 ? "var(--ink)" : rust;
  return (
    <div className={styles.rig}>
      <div className={styles.row}>
        <strong>{title}</strong>
        <strong style={{ color: accent }}>Stretch y − x = {signed(extension)}</strong>
      </div>
      <svg viewBox="0 0 660 121" fill="none" role="img"
        aria-label={`${title}. Left displacement ${fmt(left.x)}, velocity ${fmt(left.v)}. Right displacement ${fmt(right.x)}, velocity ${fmt(right.v)}. Middle spring ${extension === 0 ? 'relaxed' : extension > 0 ? 'stretched' : 'compressed'}.`}>
        {[12, 648].map(x => (
          <g key={x} transform={`translate(${x} 57) scale(${x === 12 ? 1 : -1} 1)`} stroke="var(--ink)">
            <path d="M0 -33V33" strokeWidth="4" />
            <path d="M-11 -18l11 -11m-11 22l11 -11m-11 22l11 -11m-11 22l11 -11m-11 22l11 -11m-11 22l11 -11" strokeWidth="2" />
          </g>
        ))}
        <path d="M216 26V89M444 26V89" stroke="var(--muted)" strokeWidth="2" strokeDasharray="3 5" />
        <Spring start={12} end={a - 24} color="var(--muted)" />
        <Spring start={a + 24} end={b - 24} color={accent} />
        <Spring start={b + 24} end={648} color="var(--muted)" />
        <Block x={a} v={left.v} />
        <Block x={b} v={right.v} />
        <path d={`M${a + 24} 87v25m0 -5h180v-8`} stroke="var(--muted)" strokeDasharray="5 4" strokeWidth="2" />
        <path d={`M${b - 24} 86v27m0 -6H${a + 204}`} stroke={accent} strokeWidth="5" />
      </svg>
      <div className={styles.row}>
        <span>Total energy <b>{fmt(total)}</b></span>
        <span style={{ color: accent }}>Middle spring energy {middle && middle < 0.00001 ? middle.toExponential(2) : fmt(middle)}</span>
      </div>
      <div className={styles.balance} role="img" aria-label={`Kinetic ${fmt(kinetic)}, outer springs ${fmt(outer)}, middle spring ${middle.toPrecision(5)}`}>
        <span style={{ width: `${100 * kinetic}%`, background: "var(--blue)" }} />
        <span style={{ width: `${100 * outer}%`, background: "var(--muted)" }} />
        <span style={{ width: `${100 * middle}%`, background: rust }} />
      </div>
    </div>
  );
}

export function Bench() {
  const [rightFirst, setRightFirst] = useState(false);
  const [n, setN] = useState(1);
  const [k, setK] = useState(1);
  const t = k / n;
  const { coupled, split, before, partial } = compare(k, 1 / n, rightFirst);
  const first = rightFirst ? "right" : "left", second = rightFirst ? "left" : "right";
  return (
    <figure className={styles.bench}>
      <div className={styles.row}>
        <label>Visit order <select value={first} onChange={e => setRightFirst(e.target.value === "right")}>
          <option value="left">Left first</option><option value="right">Right first</option>
        </select></label>
        <label>Step size <select value={n} onChange={e => {
          const next = Number(e.target.value);
          setN(next);
          setK(Math.round(t * next));
        }}>
          {[1, 2, 4, 8, 16, 32].map(m => <option value={m} key={m}>{m === 1 ? 1 : `1/${m}`}</option>)}
        </select></label>
      </div>
      <Rig state={coupled} title="Moving together" />
      <Rig state={split} title="One at a time" />
      <div className={styles.key}><span>Motion</span><span>Outer springs</span><span>Middle</span></div>
      <label>
        <span className={styles.row}><b>Time · {time(t)}</b><span>Step {k} of {6 * n}</span></span>
        <input type="range" min={0} max={6 * n} value={k} aria-valuetext={`Time ${time(t)}, step ${k}`} onChange={e => setK(e.target.valueAsNumber)} />
      </label>
      <div aria-live="polite" className={styles.reads}>
        {k === 0 ? <>Both masses start at zero displacement with velocity +1. Advance one step to see which position each mass reads.</> : <>
          <div>1. The {first} mass reads the <b>old {second}</b> position: {fmt(before[second].x)} at t = {time((k - 1) / n)}.</div>
          <div>2. The {second} mass reads the <b>new {first}</b> position: {fmt(partial[first].x)} at t = {time(t)}.</div>
        </>}
      </div>
      <details>
        <summary>Inspect the stored positions and velocities</summary>
        <table>
          <caption>Displacement above velocity for each mass</caption>
          <thead><tr><th>State</th><th>Left</th><th>Right</th></tr></thead>
          <tbody>{[["Together", coupled], ["Before loop", before], ["After first", partial], ["After both", split]].map(([name, s]) => {
            const state = s as State;
            return <tr key={String(name)}><th>{String(name)}</th>{[state.left, state.right].map((m, i) => <td key={i}>{fmt(m.x)}<br />{fmt(m.v)}</td>)}</tr>;
          })}</tbody>
        </table>
        After the first visit the two columns refer to different times. At step zero all rows show the initial state.
      </details>
      <figcaption>Arrows show velocity. The dotted marks behind the blocks are their starting centres. The dashed gauge travels with the left block and spans one relaxed spring. The bars divide one unit of energy between motion and the three springs. Values are rounded; changing step size snaps time to the nearest step.</figcaption>
    </figure>
  );
}
