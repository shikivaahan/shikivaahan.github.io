"use client";

import { useId, useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { type Drive, input, response } from "./response";
import css from "./readings.module.css";

const pi = Math.PI;
const x = (t: number) => 34 + t * 75 / pi;
const y = (value: number) => 112 - value * 91;
const drives: Drive[] = ["Step", "Sine", "One cycle"];

function trace(drive: Drive, sample: typeof response) {
  let path = "";
  for (let i = 0; i <= 480; i++) {
    const t = i * pi / 80;
    path += `${i ? "L" : "M"}${x(t).toFixed(2)} ${y(sample(drive, t)).toFixed(2)}`;
  }
  return path;
}

function reading(value: number) {
  return Math.abs(value) < 0.0005 ? "0.000" : value.toFixed(3).replace("-", "−");
}

export default function Readings() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 10, { poster: 0.8 });
  const name = useId();
  const [drive, setDrive] = useState<Drive>("Sine");
  const curves = useMemo(() => ({ input: trace(drive, input), output: trace(drive, response) }), [drive]);
  const a = Math.round(clock.progress * 500) * pi / 100, b = a + pi;
  const first = reading(response(drive, a)), second = reading(response(drive, b));
  const time = (t: number) => `${(t / pi).toFixed(2)}π`;

  return <figure ref={figure} className={css.sheet} data-animation="limit-readings">
    <div className={css.modes} role="radiogroup" aria-label="Input signal">
      {drives.map(mode => <label key={mode}>
        <input type="radio" name={name} checked={drive === mode} onChange={() => setDrive(mode)} />
        {mode}
      </label>)}
    </div>
    <div className={css.legend}><span>Input</span><span>Output</span></div>
    <svg className={css.plot} viewBox="0 0 508 242" role="img"
      aria-label={`${drive} input and response over time from zero to six pi. Two samples move together, pi time units apart.`}>
      <rect x={x(a)} y="12" width="75" height="200" fill="var(--blue)" opacity=".09" />
      <g fill="var(--muted)" fontSize="18">
        {[-1, 0, 1].map(level => <g key={level}>
          <path d={`M34 ${y(level)}H484`} stroke={level ? "var(--line)" : "currentColor"} />
          <text x="26" y={y(level) + 6} textAnchor="end">{level}</text>
        </g>)}
        {[0, 1, 2, 3, 4, 5, 6].map(n => <g key={n}>
          <path d={`M${x(n * pi)} 12v200`} stroke="var(--line)" />
          <text textAnchor="middle" x={x(n * pi)} y="234">{n === 0 ? 0 : n === 1 ? "π" : `${n}π`}</text>
        </g>)}
      </g>
      <g fill="none">
        <path d={curves.input} stroke="var(--rust)" strokeDasharray="6 4" strokeWidth="2" />
        <path d={curves.output} stroke="var(--blue)" strokeWidth="3" />
        <path d={`M${x(a)} 12v200M${x(b)} 12v200`} stroke="var(--ink)" />
      </g>
      <g fill="var(--blue)" stroke="white" strokeWidth="1.7">
        <circle cx={x(a)} cy={y(response(drive, a))} r="6.5" />
        <rect x={x(b) - 6} y={y(response(drive, b)) - 6} width="12" height="12" />
      </g>
    </svg>
    <div className={css.values}>
      <span>At {time(a)} <b>{first}</b></span>
      <span>At {time(b)} <b>{second}</b></span>
    </div>
    <div className={css.transport}>
      <button className={css.play} type="button" onClick={clock.playing ? clock.pause : clock.play}>
        {clock.playing ? "Pause" : clock.progress === 1 ? "Replay" : "Play"}
      </button>
      <input type="range" min={0} max={500} value={Math.round(clock.progress * 500)}
        aria-label="First sample time" aria-valuetext={`${time(a)}, output ${first}; half a cycle later ${second}`}
        onChange={event => clock.seek(event.target.valueAsNumber / 500)} />
      <button className={css.jump} type="button" onClick={() => clock.seek(0.8)}>Compare 4π and 5π</button>
    </div>
    <figcaption>Move the shaded interval to take two readings of the output, always π time units apart. Switch inputs without moving the probes. “One cycle” cuts the sine off at 2π. Values are rounded to three decimal places.</figcaption>
  </figure>;
}
