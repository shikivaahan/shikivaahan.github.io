"use client";

import { type PointerEvent, useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { entry, exit, lap, rad } from "./lap";
import { Sail, signed, Tilt, Transport } from "./Plates";
import { orbit, Sky } from "./Sky";
import { reserveOrbit } from "../orbitGesture";
import css from "./eclipse.module.css";

const gain = "#66d8ff";
const loss = "#ffab75";
const thrust = "#ff9bdd";
const night = "#0c1d40";

function point(deg: number) {
  return `${orbit * Math.cos(deg * rad)} ${-orbit * Math.sin(deg * rad)}`;
}

function curve(start: number, end: number) {
  return `M${point(start)} A${orbit} ${orbit} 0 0 0 ${point(end)}`;
}

function ink(change: number) {
  return change > 0 ? gain : change < 0 ? loss : "#f2f6ff";
}

function y(work: number) {
  return 120 - work * 0.085;
}

function trace(start: number, end: number, work: (phase: number) => number) {
  const n = Math.ceil((end - start) / 3);
  return Array.from({ length: n + 1 }, (_, i) => {
    const angle = start + (end - start) * i / n;
    return `${angle.toFixed(2)},${y(work(angle)).toFixed(2)}`;
  }).join(" ");
}


function WorkPlot({ model, phase, shadow }: {
  model: ReturnType<typeof lap>; phase: number; shadow: boolean;
}) {
  const paths = useMemo(() => model.arcs.map(({ start, end, change }) => (
    <polyline key={start} fill="none" stroke={ink(change)} points={trace(start, end, model.work)} />
  )), [model]);
  const comparison = useMemo(() => shadow ? trace(entry, 360, model.full) : null, [shadow, model]);
  const work = model.work(phase);
  const showGap = shadow && phase > entry;
  return <svg viewBox="-10 -4 380 202" role="img" aria-label={`Work since noon: ${signed(work)} joules per kilogram. ${
    shadow ? `No push between ${entry.toFixed(1)} and ${exit.toFixed(1)} degrees. The dashed curve shows uninterrupted light.` : "The curve returns to zero."
  }`}>
    <defs><clipPath id="work-drawn"><rect x="-3" y="-2" width={phase + 3} height="174" /></clipPath></defs>
    {shadow && <rect x={entry} y="0" width={exit - entry} height="170" fill="#040e24" />}
    <g stroke="#9bb2d9">
      <path d="M0 120H360" />
      <path d="M0 35H360M0 162.5H360" opacity=".48" strokeDasharray="2 4" />
    </g>
    <g fill="#c8daef" fontSize="15">
      <text x="0" y="28">+1,000</text>
      <text x="0" y="111">0</text>
      <text x="0" y="156">−500</text>
      <text x="0" y="191">Noon</text>
      <text x="180" y="191" textAnchor="middle">Midnight</text>
      <text x="360" y="191" textAnchor="end">Noon</text>
      {shadow && <g textAnchor="middle" fill="white">
        <text x={entry} y="191">P</text><text x={exit} y="191">Q</text>
      </g>}
    </g>
    {comparison && <polyline points={comparison} stroke="#c8d6f0" strokeDasharray="4 4" strokeWidth="1.8" fill="none" />}
    <g strokeWidth="2" opacity=".28">{paths}</g>
    <g clipPath="url(#work-drawn)" strokeWidth="4">{paths}</g>
    <path d={`M${phase} 0V170`} stroke="#fff" opacity=".4" />
    {showGap && <g>
      <path d={`M${phase} ${y(model.full(phase))}V${y(work)}`} stroke="#fff" strokeWidth="2" />
      <circle cx={phase} cy={y(model.full(phase))} r="4.5" fill={night} stroke="white" strokeWidth="1.5" />
    </g>}
    <circle cx={phase} cy={y(work)} r="6" fill="white" stroke={night} strokeWidth="2" />
  </svg>;
}

function Craft({ phase, tilt, now }: { phase: number; tilt: number; now: ReturnType<ReturnType<typeof lap>["at"]> }) {
  const length = 54 * Math.cos(tilt * rad) ** 2;
  const projection = length * now.projection;
  return <g transform={`translate(${point(phase)})`}>
    <g transform={`rotate(${-90 - phase})`}>
      <path d="M-56 0H62" stroke={night} strokeWidth="2" />
      <path d="M-56 0H62" stroke="#cedffb" strokeDasharray="2 4" />
      <path d="M0 -3.5H50V-8L65 0 50 8V3.5H0Z" fill="white" stroke={night} strokeWidth="1.5" />
      {!now.dark && <path d={`M${projection} 0v${-length * Math.cos((phase + tilt) * rad)}`}
        stroke={thrust} strokeWidth="1.8" strokeDasharray="3 3" />}
    </g>
    <g transform="scale(.65)"><Sail tilt={tilt} dark={now.dark} /></g>
    {!now.dark && <g>
      <path d={`M0 -2H${length - 11}V-6L${length} 0 ${length - 11} 6V2H0Z`}
        fill={thrust} stroke={night} strokeWidth="1" transform={`rotate(${180 + tilt})`} />
      <circle transform={`rotate(${-90 - phase})`} cx={projection} r="3.8" fill={ink(now.power)} stroke={night} strokeWidth="1.5" />
    </g>}
    <circle r="3.4" fill="white" stroke={night} strokeWidth="1.5" />
  </g>;
}

export default function Shadow() {
  const [shadow, setShadow] = useState(false);
  const [tilt, setTilt] = useState(30);
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 16);
  const phase = 360 * clock.progress;
  const model = useMemo(() => lap(tilt, shadow), [tilt, shadow]);
  const now = model.at(phase);
  const end = model.at(360);
  const status = now.dark ? "In shadow · no push" : Math.abs(now.projection) < 1e-10
    ? "Sideways · no work" : now.power > 0 ? "Light adds energy" : "Light takes energy away";
  const direction = `left${tilt ? tilt > 0 ? " and up" : " and down" : ""}`;
  const description = `${phase.toFixed(1)}° from noon. ${status}. Work ${signed(now.work)} joules per kilogram. Impulse ${now.impulse.toFixed(3)} newton seconds per kilogram.`;

  function moveAroundOrbit(event: PointerEvent<SVGCircleElement>) {
    const ring = event.currentTarget;
    if (!event.isPrimary) return;
    if (event.type === "pointerdown") ring.setPointerCapture(event.pointerId);
    else if (!ring.hasPointerCapture(event.pointerId)) return;
    const box = ring.getBoundingClientRect();
    const dx = event.clientX - box.left - box.width / 2;
    const dy = box.top + box.height / 2 - event.clientY;
    if (Math.hypot(dx, dy) < box.width / 8) return;
    const angle = Math.atan2(dy, dx) / rad;
    // Leave a small landing zone at noon so a finger can finish a lap.
    if (Math.abs(angle) < 3) clock.seek(phase > 180 ? 1 : 0);
    else clock.seek((angle < 0 ? angle + 360 : angle) / 360);
  }

  return (
    <figure id="one-lap" ref={figure} data-animation="orbital-work" className={`${css.plate} ${css.orbital}`}>
      <div className={css.experiment}>
        <div className={css.switches} role="group" aria-label="Illumination">
          {[false, true].map(on => <button key={String(on)} type="button" aria-pressed={shadow === on}
            onClick={() => { clock.pause(); setShadow(on); }}>{on ? "Earth’s shadow" : "Always on"}</button>)}
        </div>
        <Tilt tilt={tilt} set={value => { clock.pause(); setTilt(value); }} />
      </div>
      <div className={css.night}>
        <div className={css.orbit}>
          <svg viewBox="-198 -166 396 332" role="img" aria-label={`Anticlockwise from noon at right. ${
            now.dark ? "Earth blocks the light" : `Light pushes ${direction}`
          }. ${description}`}>
            <Sky shadow={shadow} />
            <circle r={orbit} fill="none" stroke="#b9cee9" strokeWidth="1.6" />
            {model.arcs.map(({ start, end, change }) => (
              <g key={start}>
                {!change && <path d={curve(start, end)} fill="none" stroke="#050f26" strokeWidth="3" />}
                <path d={curve(start, end)} fill="none" stroke={ink(change)} opacity={change ? ".37" : ".8"}
                  strokeWidth={change ? 3 : 2} strokeDasharray={change ? undefined : "3 5"} />
                {phase > start && change !== 0 && <path d={curve(start, Math.min(phase, end))} fill="none"
                  stroke={ink(change)} strokeWidth="5" />}
              </g>
            ))}
            {shadow && <g fill="white" textAnchor="middle" fontSize="17" fontWeight="600">
              <circle transform={`translate(${point(entry)})`} r="4" />
              <circle transform={`translate(${point(exit)})`} r="4" />
              <text x="-78" y="-133">P</text><text x="-78" y="146">Q</text>
            </g>}
            <Craft phase={phase} tilt={tilt} now={now} />
            <circle r={orbit} fill="none" stroke="transparent" strokeWidth="50" ref={reserveOrbit}
              className={css.handle} onPointerDown={moveAroundOrbit} onPointerMove={moveAroundOrbit} />
          </svg>
          <div className={css.key}>
            <span>Motion</span><span style={{ color: thrust }}>{now.dark ? "No push" : "Push"}</span>
            <span style={{ color: "#ffe7a3" }}>Sunlight</span>
          </div>
        </div>
        <div className={css.plot}>
          <div className={css.balance}><span>Work since noon</span><strong>{signed(now.work)} J/kg</strong></div>
          <WorkPlot model={model} phase={phase} shadow={shadow} />
          <div className={css.tally}>
            <span style={{ color: gain }}>Gained {signed(now.gained)}</span>
            <span style={{ color: loss }}>Lost {signed(now.lost)}</span>
          </div>
          <div className={css.tally}>
            <strong>{status}</strong>
            <span>{Number(now.power.toFixed(3))} W/kg</span>
          </div>
          <div className={css.projection}>
            {now.dark ? 'Dashed: light left on' :
              `${signed(100 * now.projection)}% of the push along the motion`}
          </div>
        </div>
      </div>
      <div className={css.net}>
        <strong>Whole lap: {signed(end.work)} J/kg</strong>
        <span>Impulse {end.impulse.toFixed(3)} N·s/kg</span>
      </div>
      <Transport clock={clock} name="one orbit" label="Position from noon" description={description}
        max={360} step={1} value={`${Math.round(phase)}°`} />
      <div className={css.steps} role="group" aria-label="Inspect a position">
        <button type="button" onClick={() => clock.seek(0)}>Start</button>
        <button type="button" onClick={() => clock.seek(entry / 360)}>{shadow ? "Entry P" : "116°"}</button>
        <button type="button" onClick={() => clock.seek(.5)}>Midnight</button>
        <button type="button" onClick={() => clock.seek(exit / 360)}>{shadow ? "Exit Q" : "244°"}</button>
        <button type="button" onClick={() => clock.seek(345 / 360)}>345°</button>
        <button type="button" onClick={() => clock.seek(1)}>End</button>
      </div>
      <div className={css.summary}>
        <div>In light so far: <strong>{(now.litSeconds / 60).toFixed(1)} min</strong> · Impulse: <strong>{now.impulse.toFixed(3)} N·s/kg</strong></div>
      </div>
      <figcaption>
        Drag the sail or choose a position. Follow the dotted guide from the pink push to the white line of motion. The dot marks the part that helps or hurts.{" "}
        {shadow ? "Dashed curve: the same lap without shadow." : "The light passes through Earth in this first experiment."}{" "}
        Perfect mirror, 10 m²/kg, prescribed 700 km circle, no drag. Sail enlarged; arrows have different scales.
      </figcaption>
    </figure>
  );
}
