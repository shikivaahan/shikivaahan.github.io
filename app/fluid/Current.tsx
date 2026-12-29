"use client";

import { useId, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { field, release, tracer } from "./shear";
import css from "./current.module.css";

const scale = 180 / Math.PI;
const X = (x: number) => 60 + scale * x;
const Y = (y: number) => 300 - scale * y;
const columns = Array.from({ length: 9 }, (_, i) => 20 + 40 * i);
const samples = Array.from({ length: 81 }, (_, i) => i / 80);
const format = (n: number) => (Math.abs(n) < .005 ? 0 : n).toFixed(2);
const graphY = (omega: number) => 72 - 60 * omega;
const graphX = (t: number) => 34 + 228 * t / Math.PI;
const trail = samples.map(f => {
  const { x, y } = tracer(f * Math.PI, true);
  return `${X(x)},${Y(y)}`;
}).join(" ");

function trace(frozen: boolean, moving: boolean) {
  return samples.map(f => {
    const t = f * Math.PI;
    const { omega } = moving ? tracer(t, frozen) : field(release, t, frozen);
    return `${graphX(t)},${graphY(omega)}`;
  }).join(" ");
}

const graphs = [false, true].map(frozen => ({ dye: trace(frozen, true), probe: trace(frozen, false) }));

export default function Current() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 10, { poster: .8 });
  const [frozen, setFrozen] = useState(false);
  const id = useId();
  const t = clock.progress * Math.PI;
  const dye = tracer(t, frozen);
  const probe = field(release, t, frozen);
  const graph = graphs[Number(frozen)];
  const time = `t = ${t.toFixed(2)}`;

  return <figure ref={figure} className={css.sheet} data-animation="fluid-shear">
    <div className={css.options} role="group" aria-label="Velocity pattern">
      {[false, true].map(mode => <label key={String(mode)}>
        <input type="radio" name={id} checked={mode === frozen} onChange={() => setFrozen(mode)} />
        {mode ? "Hold fixed" : "Carry with current"}
      </label>)}
    </div>
    <div className={css.scene}>
      <svg viewBox="0 0 360 360" role="img" aria-label={frozen ? "Dye bends across fixed vertical bands of vorticity." : "Dye travels diagonally with a band of positive vorticity."}>
        <defs>
          <linearGradient id={`${id}-colour`}>
            {samples.map(f => {
              const { omega } = field((360 * f - 60) / scale, t, frozen);
              return <stop key={f} offset={f} stopColor={omega > 0 ? "#bd571c" : "#204abb"} stopOpacity={.48 * Math.abs(omega)} />;
            })}
          </linearGradient>
          <clipPath id={`${id}-past`}><rect width={X(dye.x)} height="360" /></clipPath>
        </defs>
        <rect width="360" height="360" fill="white" />
        <rect width="360" height="360" fill={`url(#${id}-colour)`} />
        {columns.map(cx => {
          const { v } = field((cx - 60) / scale, t, frozen);
          return <g key={cx} stroke="#303e55" strokeWidth="1.4" fill="none">
            {columns.map(cy => <path key={cy} transform={`translate(${cx} ${cy}) rotate(${-Math.atan(v) * 180 / Math.PI})`}
              d={`M${-10 * Math.hypot(1, v)} 0H${10 * Math.hypot(1, v)}m-5 -4 5 4 -5 4`} />)}
          </g>;
        })}
        <polyline points={frozen ? trail : `120,300 ${X(dye.x)},${Y(dye.y)}`} clipPath={`url(#${id}-past)`} stroke="var(--ink)" strokeWidth="3" fill="none" />
        <rect x="111" y="291" width="18" height="18" fill="white" stroke="var(--blue)" strokeWidth="3" />
        <circle cx={X(dye.x)} cy={Y(dye.y)} r="7" fill="var(--ink)" stroke="white" strokeWidth="2" />
      </svg>
      <div>
        <strong>Vorticity over time</strong>
        <svg viewBox="0 0 280 166" role="img" aria-label={frozen ? "At the probe vorticity stays constant. On the dye it falls then rises." : "On the dye vorticity stays constant. At the probe it rises then falls."}>
          {[-1, 0, 1].map(n => <g key={n}>
            <text x="25" y={graphY(n) + 5} textAnchor="end">{n}</text>
            <path d={`M34 ${graphY(n)}h228`} stroke="#bbc6db" />
          </g>)}
          <text x="34" y="157">0</text><text x="262" y="157" textAnchor="end">π</text>
          <path d={`M${graphX(t)} 6V139`} stroke="var(--muted)" />
          <polyline points={graph.probe} fill="none" stroke="var(--blue)" strokeDasharray="5 3" strokeWidth="2.5" />
          <polyline points={graph.dye} fill="none" stroke="var(--ink)" strokeWidth="2.5" />
          <rect x={graphX(t) - 5} y={graphY(probe.omega) - 5} width="10" height="10" stroke="var(--blue)" strokeWidth="2" fill="white" />
          <circle cx={graphX(t)} cy={graphY(dye.omega)} r="4" fill="var(--ink)" />
        </svg>
        <div className={css.reading}>On the dye <b>{format(dye.omega)}</b></div>
        <div className={css.reading}>At release point <b>{format(probe.omega)}</b></div>
      </div>
    </div>
    <div className={css.controls}>
      <button type="button" onClick={clock.playing ? clock.pause : clock.play}>{clock.playing ? "Pause" : clock.progress === 1 ? "Replay" : "Play"}</button>
      <input type="range" min="0" max="1000" value={Math.round(clock.progress * 1000)} aria-label="Flow time" aria-valuetext={time} onChange={e => clock.seek(e.target.valueAsNumber / 1000)} />
      <span>{time}</span>
    </div>
    <figcaption>Arrows give velocity. Rust bands have positive vorticity, blue bands negative. The dot leaves a trail from the square, a fixed probe. Switch patterns at the same time to compare two runs from the same release. Ten seconds of playback covers π units of model time.</figcaption>
  </figure>;
}
