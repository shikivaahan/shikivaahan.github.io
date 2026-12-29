"use client";

import { useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { Transport } from "./ErrorRoutes";
import { experiment, isolate } from "./experiment";
import css from "./recurrence.module.css";

function power(n: number) {
  return String(n).split("").map(c => c === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("");
}

function magnitude(n: number) {
  if (n === 0) return "0";
  if (n >= .01 && n < 1000) return n.toPrecision(6);
  const [base, exponent] = n.toExponential(5).split("e");
  return `${base} × 10${power(+exponent)}`;
}

const modes = ["x = 3/4", "x = 1 − 2⁻⁵³", "Only h₉ at 3/4"];
const xAt = (k: number) => 44 + (k - 2) * 5;

function trace(mode: number) {
  const samples = mode === 2 ? isolate() : experiment(mode === 1 ? 1 - 2 ** -53 : .75);
  const top = mode === 1 ? 10 : 4;
  const bottom = mode === 1 ? -32 : -20;
  const ticks = mode === 1 ? [8, 0, -8, -16, -24, -32] : [4, 0, -4, -8, -12, -16, -20];
  const height = (exp: number) => 15 + 218 * (top - exp) / (top - bottom);
  const yAt = (v: number) => v === 0 ? 254 : height(Math.log10(v));
  const line = (key: "early" | "late") => samples.map(s => `${xAt(s.k)},${yAt(s[key])}`).join(" ");
  const curves = <>
    <polyline points={line("early")} stroke="var(--copper)" strokeWidth="2.4" strokeDasharray="5 2" fill="none"/>
    <polyline points={line("late")} stroke="var(--blue)" strokeWidth="2.4" fill="none"/>
    {samples.map(s => "actual" in s && <circle key={s.k} cx={xAt(s.k)} cy={yAt(s.actual)} r="1.85" />)}
  </>;
  return { samples, curves, yAt, height, ticks };
}

export default function Growth() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 16, { poster: 1 });
  const [mode, setMode] = useState(0);
  const { samples, curves, height, ticks, yAt } = useMemo(() => trace(mode), [mode]);
  const last = samples.length - 1;
  const point = samples[Math.round(clock.progress * last)];
  const x = xAt(point.k);
  const isolated = "effect" in point;
  const degree = `Degree ${point.k}`;
  return <figure ref={figure} data-animation="roundoff-growth" className={css.sheet}>
    <div className={css.choices} role="group" aria-label="Experiment">
      {modes.map((label, i) => <button key={label} type="button" aria-pressed={mode === i}
        onClick={() => { clock.pause(); setMode(i); }}>{label}</button>)}
    </div>
    <svg className={css.plot} viewBox="0 0 364 284" aria-hidden="true" fill="currentColor">
      {ticks.map(n => <g key={n} transform={`translate(0 ${height(n)})`}>
        <text textAnchor="end" x="36" y="5">{n ? `10${power(n)}` : "1"}</text>
        <path d="M44 0H354" stroke={n ? "var(--line)" : "var(--muted)"} />
      </g>)}
      {mode === 0 && <><text x="36" y="259" textAnchor="end">0</text><path d="M44 254H354" stroke="var(--line)"/></>}
      {[2, 16, 32, 48, 64].map(k => <text key={k} x={xAt(k)} y="278" textAnchor="middle">{k}</text>)}
      <g opacity=".18">{curves}</g>
      <svg x="0" y="0" width={xAt(samples[0].k + clock.progress * last) + 1} height="265" overflow="hidden">{curves}</svg>
      <path d={`M${x} 10V261`} stroke="var(--muted)" strokeDasharray="2 3"/>
      <rect x={x-4} y={yAt(point.early)-4} width="8" height="8" fill="var(--copper)"/>
      <circle cx={x} cy={yAt(point.late)} r="4" fill="var(--blue)"/>
      {!isolated && <circle cx={x} cy={yAt(point.actual)} r="4"/>}
    </svg>
    <Transport clock={clock} name="Polynomial degree" max={last} description={degree} value={degree} />
    <div className={css.readout} aria-live={clock.playing ? "off" : "polite"} aria-atomic="true">
      <span className={css.early}>Immediate bound</span><strong>{magnitude(point.early)}</strong>
      <span className={css.late}>{isolated ? "Linked magnitude" : "Signed bound"}</span><strong>{magnitude(point.late)}</strong>
      {isolated ? <><span>Sign of effect</span><strong>{point.effect < 0 ? "Negative" : "Positive"}</strong></>
        : <><span className={css.actual}>Replay error</span><strong>{magnitude(point.actual)}</strong></>}
    </div>
    <figcaption>
      Absolute magnitudes by degree, on a logarithmic scale. {isolated
        ? "One error of −2⁻⁵⁴ enters at degree nine. The solid curve follows its magnitude through otherwise exact steps. The dashed curve forgets the shared sign at every step."
        : "The dots compare a binary64 replay with the exact polynomial. Both curves allow for fresh errors at every step. "}
      {mode === 0 && "Exact zeros sit on a separate row below the scale."}
    </figcaption>
  </figure>;
}
