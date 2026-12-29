"use client";

import { useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { compare, project, sample } from "./orbit";
import { Transport, blue, rust } from "./Transport";
import css from "./shape.module.css";

const angle = (p: { ux: number; uy: number }) =>
  ((360 + Math.atan2(p.uy, p.ux) * 180 / Math.PI) % 360).toFixed(1);

export default function Rays() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 15, { poster: .6 });
  const [a, setA] = useState(1.25);
  const [e, setE] = useState(.6);
  const [timed, setTimed] = useState(false);
  const [selected, select] = useState(1);
  const { rows, rms } = useMemo(() => compare(a, e, timed), [a, e, timed]);
  const seconds = clock.progress * 15;
  const tracing = seconds < 9;
  const fraction = Math.max(0, (seconds - 10) / 5);
  const index = tracing ? Math.floor(seconds) : selected;
  const trial = tracing ? sample(a, e, timed, seconds) : rows[index];
  const actual = tracing ? sample(1, .2, true, seconds) : rows[index].observed;
  const dot = project(trial, fraction), ring = project(actual, fraction);
  const phase = tracing ? `${index + 1} of 10 marked` : fraction === 0 ? "Ten positions"
    : fraction === 1 ? "Unit directions" : `Normalising · ${Math.round(100 * fraction)}%`;
  const status = timed ? rms === 0 ? "All ten directions agree." : "Try matching the period and the shape."
    : a === 1 && e === .2 ? "The shape is right. The timetable is still wrong. Try equal times."
    : "Change either slider. Only the lengths respond.";

  return (
    <figure ref={figure} className={css.sheet} data-animation="orbit-rays">
      <div className={css.row}>
        <div className={css.rule} role="radiogroup" aria-label="Trial sampling">
          {[false, true].map(value => <label key={String(value)}>
            <input type="radio" name="sampling" checked={timed === value}
              onChange={() => { clock.pause(); setTimed(value); }} />
            {value ? "Equal times" : "Equal angles"}
          </label>)}
        </div>
        <strong>{phase}</strong>
      </div>
      <div className={css.pair}>
        <div>
          <svg viewBox="-260 -154 418 308" role="img" className={css.orbit}
            aria-label={`${phase}. Earth at the cross. Trial radius ${dot.radius.toFixed(3)}, reference radius ${ring.radius.toFixed(3)}.`}>
            <g transform="scale(100 -100)" fill="none">
              <circle r="1" stroke="var(--muted)" strokeDasharray=".042 .04" strokeWidth=".014"/>
              <ellipse cx={-a*e} rx={a} ry={a*Math.sqrt(1-e*e)} stroke={blue} fill={blue}
                fillOpacity=".04" strokeWidth=".021" opacity={1-.55*fraction}/>
              {rows.map((p, i) => {
                if (tracing && i > index) return null;
                const u = project(p, fraction), v = project(p.observed, fraction);
                return <g key={i}>
                  <path d={`M0 0L${p.x} ${p.y}L${u.x} ${u.y}`} stroke={blue} opacity=".23" strokeWidth=".012"/>
                  <path d={`M0 0L${v.x} ${v.y}`} stroke={rust} opacity=".19" strokeWidth=".012"/>
                  <circle cx={v.x} cy={v.y} r=".066" stroke={rust} strokeWidth=".019"/>
                  <circle cx={u.x} cy={u.y} r=".04" fill={blue}/>
                </g>;
              })}
              <path d={`M0 0L${ring.x} ${ring.y}`} stroke={rust} strokeWidth=".023"/>
              <path d={`M0 0L${dot.x} ${dot.y}`} stroke={blue} strokeWidth=".032"/>
              {!tracing && <path d={`M${dot.x} ${dot.y}L${ring.x} ${ring.y}`} stroke="currentColor"
                strokeDasharray=".04 .035" strokeWidth=".023" opacity={fraction}/>}
              <circle cx={ring.x} cy={ring.y} r=".095" stroke={rust} strokeWidth=".029" fill="var(--wash)"/>
              <circle cx={dot.x} cy={dot.y} r=".059" fill={blue}/>
              <path d="M-.075 0H.075M0 -.075V.075" stroke="currentColor" strokeWidth=".035"/>
            </g>
          </svg>
          <div className={css.key}>
            <span className={css.dot}>Trial {angle(trial)}°</span>
            <span className={css.ring}>{tracing ? "Reference path" : "Observed"} {angle(actual)}°</span>
          </div>
        </div>
        <div className={css.inspector}>
          <strong>{tracing ? "Moving trial point" : `Row ${index + 1} · trial radius`}</strong>
          <div className={css.gauge} aria-hidden="true">
            <span style={{ width: `${dot.radius * 40}%` }}/>
            <i style={{ left: `${trial.radius * 40}%` }}/>
          </div>
          <div className={css.row}>
            <span>Orbit {trial.radius.toFixed(3)}</span>
            <b style={{ color: blue }}>Now {dot.radius.toFixed(3)}</b>
          </div>
          <div className={css.score}>
            <span>Unit gaps</span>
            <strong>RMS gap {rms.toFixed(4)}</strong>
          </div>
          <div className={css.gaps} role="group" aria-label="Inspect each row’s unit gap">
            {rows.map((p, i) => <button type="button" key={i}
              aria-label={`Row ${i + 1}, unit gap ${p.gap.toFixed(4)}`} aria-pressed={!tracing && selected === i}
              onClick={() => { select(i); clock.seek(1); }}>
              <span style={{ height: `${p.gap * 1.8}rem` }}/>{i + 1}
            </button>)}
          </div>
          <p>{tracing ? "Select a bar to jump to its final gap." : `Row ${index + 1} · gap ${rows[index].gap.toFixed(4)}`}</p>
        </div>
      </div>
      <Transport clock={clock} label="Sampling and normalisation" value={phase}
        stops={[["Positions", .6], ["Unit rays", 1]]}/>
      <div className={css.parameters}>
        <label>Size, <i>a</i> <b>{a.toFixed(2)}</b>
          <input type="range" min="0.8" max="1.4" step="0.01" value={a}
            onChange={event => { clock.pause(); setA(event.target.valueAsNumber); }}/>
        </label>
        <label>Eccentricity, <i>e</i> <b>{e.toFixed(2)}</b>
          <input type="range" min="0" max="0.75" step="0.01" value={e}
            onChange={event => { clock.pause(); setE(event.target.valueAsNumber); }}/>
        </label>
      </div>
      <div className={css.row}>
        <button type="button" className={css.link} onClick={() => {
          setA(1); setE(.2); clock.seek(1);
        }}>Restore size and eccentricity only</button>
        <span role="status">{status}</span>
      </div>
      <figcaption>
        The cross marks Earth’s centre. Each second of playback marks another pair of points;
        only the timed paths represent flight. Then both sets slide to the dashed circle.
        The gauge marks the trial’s starting radius with a tick and unit length with a dashed line.
        Each bar gives the final straight-line gap on the unit circle, from zero to two.
        Select a row to see that gap. RMS is the square root of the mean of the ten squared gaps.
      </figcaption>
    </figure>
  );
}
