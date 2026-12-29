"use client";

import { useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { duration, exact, simulate, steps } from "./model";
import css from "./portrait.module.css";

const blue = "var(--blue)", rust = "#a24421";
const point = ({ x, v }: ReturnType<typeof exact>) => `${(x * 31).toFixed(2)},${(-v * 15.5).toFixed(2)}`;
const reference = Array.from({ length: 501 }, (_, i) => point(exact(duration * i / 500))).join(" ");

// A horizontally magnified slice of the unit disk near +1.
const horizontal = (x: number) => 268 + 9000 * (x - 1);
const boundary = Array.from({ length: 241 }, (_, i) => {
  const y = (i - 120) / 500;
  return `${horizontal(Math.sqrt(1 - y * y)).toFixed(2)},${i - 120}`;
}).join(" ");

export default function Portrait() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, duration, { poster: 1 });
  const [h, setH] = useState(0.1);
  const run = useMemo(() => {
    const solution = simulate(h);
    return { ...solution, points: solution.samples.map(point).join(" ") };
  }, [h]);
  const n = Math.round(clock.progress * run.count);
  const t = n * h;
  const time = `${t.toFixed(4)} s`;
  const physical = exact(t), numerical = run.samples[n];
  const status = run.gain > 1 ? "Outside: growth" : run.gain < 1 ? "Inside: decay" : "On the rim: neutral";
  return <figure className={css.figure} ref={figure} data-animation="damping-portrait">
    <div className={css.row} role="group" aria-label="Forward Euler step in seconds">
      Step (s)
      {steps.map(step => <button type="button" key={step} aria-pressed={step === h} onClick={() => { clock.pause(); setH(step); }}>{step}</button>)}
    </div>
    <div className={css.plots}>
      <div>
        <strong>Motion over 10 seconds</strong>
        <svg viewBox="-160 -154 320 308" role="img" aria-label="Position versus half the velocity. The exact spiral closes in on the origin. The dashed circle marks the starting energy.">
          <path d="M-148 0H148M0 -144V144" stroke="var(--line)" />
          <circle r="62" stroke="var(--muted)" strokeDasharray="3 4" fill="none" />
          <text x="8" y="-131">v / 2</text><text x="112" y="19">x (m)</text>
          <polyline points={reference} fill="none" stroke={blue} strokeWidth="2.2" />
          <polyline points={run.points} fill="none" stroke={rust} strokeWidth="2" strokeDasharray="5 2" />
          <circle cx={physical.x * 31} cy={-physical.v * 15.5} r="5" fill={blue} stroke="white" />
          <rect x={numerical.x * 31 - 5} y={-numerical.v * 15.5 - 5} width="10" height="10" fill={rust} stroke="white" />
        </svg>
      </div>
      <div>
        <strong>One step: {status.toLowerCase()}</strong>
        <svg viewBox="0 -154 320 308" role="img" aria-label={`Right edge of the unit disk. ${status}. Multiplier magnitude ${run.gain.toFixed(6)}.`}>
          <polygon points={`0,-120 ${boundary} 0,120`} fill="var(--wash)" />
          <polyline points={boundary} stroke="var(--ink)" strokeWidth="1.8" fill="none" />
          <path d="M0 0H304M268 -120V120" stroke="var(--line)" />
          <text x="8" y="-133">Imaginary part</text>
          <text x="32" y="-18">Decay</text><text x="228" y="-85">Growth</text>
          {[0.975, 0.99, 1].map(x => <g key={x} transform={`translate(${horizontal(x)},0)`}>
            <path d="M0 120v5" stroke="currentColor" />
            <text textAnchor="middle" y="141">{x}</text>
          </g>)}
          <text x="110" y="141" textAnchor="middle">Real part</text>
          {[-1, 1].map(sign => <g key={sign}>
            <path d={`M268 0L${horizontal(1 - 0.11 / 8)} ${sign * 500 * run.im * 0.11 / h}`} stroke={rust} strokeDasharray="3 3" />
            <circle cx={horizontal(run.re)} cy={sign * run.im * 500} r="5" fill={rust} stroke="white" />
          </g>)}
        </svg>
        <span>Factor per step: {run.gain.toFixed(6)}</span>
      </div>
    </div>
    <div className={css.row}>
      <button type="button" onClick={clock.playing ? clock.pause : n === run.count ? clock.restart : clock.play}>{clock.playing ? "Pause" : n === run.count ? "Replay" : "Play"}</button>
      <input type="range" min={0} max={run.count} value={n} aria-label="Integration step number" aria-valuetext={`Step ${n}, ${time}`} onChange={e => clock.seek(e.target.valueAsNumber / run.count)} />
      <span>{time}</span>
    </div>
    <table>
      <thead><tr><th>Step {n}</th><th>x (m)</th><th>v (m/s)</th><th>Energy (J)</th></tr></thead>
      <tbody>{[physical, numerical].map(({ x, v, energy }, i) => <tr key={i} style={{ color: i ? rust : blue }}>
        <th scope="row">{i ? "Euler" : "Exact"}</th><td>{x.toFixed(3)}</td><td>{v.toFixed(3)}</td><td>{energy.toFixed(3)}</td>
      </tr>)}</tbody>
    </table>
    <figcaption>The blue dot and copper square show the same instant, sampled at Euler steps. Lines show the full run. The dashed circle marks 8 J; twice its radius means four times the energy. The second plot magnifies the right edge of the stability disk, stretching the horizontal scale 18 times relative to the vertical. The two dots there depend on the step size alone.</figcaption>
  </figure>;
}
