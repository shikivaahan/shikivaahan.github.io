"use client";

import { useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { fitRadii, project, readings } from "./orbit";
import { Transport, blue, rust } from "./Transport";
import css from "./shape.module.css";

const turn = 2 * Math.PI;
const x = (theta: number) => 360 * theta / turn;
const y = (inverse: number) => 300 * (1.4 - inverse);

export default function Recovery() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 12, { poster: .3 });
  const [shuffled, shuffle] = useState(false);
  const [error, setError] = useState(0);
  const points = useMemo(() => readings(shuffled, error), [shuffled, error]);
  const step = clock.progress * 10;
  const count = Math.floor(step);
  const moving = Math.min(9, count);
  const focus = points[moving];
  const fit = useMemo(() => fitRadii(points.slice(0, count)), [points, count]);
  const curve = useMemo(() => fit && Array.from({ length: 181 }, (_, i) => {
    const theta = i * turn / 180;
    return `${2*i},${y(fit.c + fit.d*Math.cos(theta) + fit.g*Math.sin(theta))}`;
  }).join(" "), [fit]);
  const amount = (i: number) => Math.min(1, Math.max(0, step - i));
  const now = project(focus, 1 - amount(moving));
  const phase = `${count} of 10 radii fitted`;

  return <figure className={css.sheet} ref={figure} data-animation="orbit-recovery">
    <div className={css.row}>
      <strong>{phase}</strong>
      <span style={{ color: rust }}>Row {focus.row} · {x(focus.theta).toFixed(1)}° · r = {now.radius.toFixed(3)}</span>
    </div>
    <div className={css.recovery}>
      <svg className={css.orbit} role="img" viewBox="-145 -122 265 244"
        aria-label={`${phase}. ${fit ? `Fitted ellipse, size ${fit.a.toFixed(4)}, eccentricity ${fit.e.toFixed(4)}.` : "Three directions with radii needed."}`}>
        <g transform="scale(100 -100)" fill="none">
          <circle r="1" stroke="var(--muted)" strokeWidth=".012" strokeDasharray=".04 .04"/>
          {fit && <ellipse transform={`rotate(${x(fit.omega)})`} cx={-fit.a*fit.e} rx={fit.a}
            ry={fit.a*Math.sqrt(1-fit.e*fit.e)} stroke={blue} strokeWidth=".024" fill={blue} fillOpacity=".045"/>}
          {points.map((p, i) => {
            const q = project(p, 1 - amount(i));
            return <g key={p.row}>
              <path d={`M0 0L${q.x} ${q.y}`} stroke={i === moving ? rust : "var(--line)"} strokeWidth={i === moving ? .022 : .012}/>
              <circle cx={q.x} cy={q.y} r={i === moving ? .061 : .044} fill={i < count ? rust : "var(--wash)"}
                stroke={i <= moving ? rust : "var(--muted)"} strokeWidth=".016"/>
            </g>;
          })}
          <path d="M-.07 0H.07M0 -.07V.07" stroke="currentColor" strokeWidth=".03"/>
        </g>
      </svg>
      <div>
        <strong>Reciprocal radius, 1/r</strong>
        <svg className={css.orbit} role="img" viewBox="-44 -10 432 253"
          aria-label={fit ? `Fitted wave with mean level ${fit.c.toFixed(4)} and amplitude ${fit.amplitude.toFixed(4)}` : "Each filled point is a measurement used in the fit."}>
          <g fontSize="17" fill="var(--muted)">
            {[.8, 1, 1.2, 1.4].map(v => <g key={v} transform={`translate(0 ${y(v)})`}>
              <text x="-10" y="6" textAnchor="end">{v.toFixed(1)}</text>
              <path d="M0 0H360" stroke={v === 1 ? "var(--muted)" : "var(--line)"} strokeDasharray={v === 1 ? "4 4" : undefined}/>
            </g>)}
            {[0, 90, 180, 270, 360].map(v => <g key={v} transform={`translate(${v} 0)`}>
              <text y="229" textAnchor="middle">{v}°</text>
              <path d="M0 0V208" stroke="var(--line)"/>
            </g>)}
          </g>
          {fit && curve && <g stroke={blue} fill="none">
            <path d={`M0 ${y(fit.c)}H360`} strokeDasharray="8 3" strokeWidth="1.5"/>
            <polyline points={curve} strokeWidth="2.75"/>
          </g>}
          {points.map((p, i) => {
            const endpoint = y(1 / project(p, 1 - amount(i)).radius);
            return <g key={p.row} transform={`translate(${x(p.theta)} 0)`}>
              {i === moving && <path d={`M0 208V${endpoint}`} stroke={rust} strokeDasharray="3 3"/>}
              <circle cy={endpoint} r={i === moving ? 6 : 4.5} fill={i < count ? rust : "var(--wash)"}
                stroke={i <= moving ? rust : "var(--muted)"} strokeWidth="2"/>
            </g>;
          })}
        </svg>
      </div>
    </div>
    <div className={css.result}>
      {fit ? <>
        <span>Offset {fit.c.toFixed(4)} · amplitude {fit.amplitude.toFixed(4)}</span>
        <strong>Fit: a = {fit.a.toFixed(4)} · e = {fit.e.toFixed(4)}</strong>
      </> : <span>We need three distinct directions with measured lengths to fix the curve.</span>}
    </div>
    <Transport clock={clock} label="Restore measured radii" value={phase}
      stops={[["Directions", 0], ["Three", .3], ["All ten", 1]]}/>
    <div className={css.parameters}>
      <label>Row 1 radius error <b>{error > 0 ? "+" : ""}{error}%</b>
        <input type="range" min={-5} max={5} step={1} value={error}
          onChange={event => { clock.pause(); setError(event.target.valueAsNumber); }}/>
      </label>
      <div className={css.row}>
        <label className={css.check}><input type="checkbox" checked={shuffled}
          onChange={event => { clock.pause(); shuffle(event.target.checked); }}/>Shuffle rows</label>
        <button type="button" className={css.link} onClick={() => { clock.pause(); setError(0); }}>Clear error</button>
      </div>
    </div>
    <figcaption>
      Open circles start at unit length. Each moves to its measured radius, then fills in and joins the fit.
      The plot follows the same move in reciprocal distance against direction. The dashed blue line is the fitted offset.
      Only completed rows count. Playback controls the order of calculation, not orbital time.
    </figcaption>
  </figure>;
}
