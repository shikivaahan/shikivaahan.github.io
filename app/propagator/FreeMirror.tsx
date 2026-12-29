"use client";

import { useId, useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { add, cutoff, duration, flight, type Vector } from "./flight";
import styles from "./flight.module.css";

type Run = ReturnType<typeof flight>;
type Frame = ReturnType<Run["at"]>;
const purple = "#8e3473", blue = "var(--blue)", gold = "#a8640b";
const clockText = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// Arrows are projected after scaling in space, including their foreshortening.
function arrow(x: number, y: number, colour: string, double = false) {
  const length = Math.hypot(x, y);
  if (length < 0.5) return null;
  return <g transform={`rotate(${Math.atan2(y, x)*180/Math.PI})`} fill={colour} stroke="white" strokeWidth="1" paintOrder="stroke">
    <path d={`M0 -2.4H${length}V2.4H0Z`} />
    <g transform={`translate(${length} 0) scale(${Math.min(1, length/(double ? 26 : 14))})`}>
      <path d="M0 0L-14 -7V7Z" />
      {double && <path d="M-11 0L-25 -7V7Z" />}
    </g>
  </g>;
}

function Mirror({ s, offset, overhead }: { s: Frame; offset: number; overhead: boolean }) {
  const foil = useId();
  // Orthographic camera looking from -Y, elevated above the XY plane.
  const sin = overhead ? 1 : 0.6, cos = overhead ? 0 : 0.8;
  const up = (v: Vector) => -sin*v[1] - cos*v[2];
  const scale = 87;
  const { u, across, n, force, torque } = s;
  const x = u[0]*scale*offset, y = up(u)*scale*offset;
  const front = sin*n[2] - cos*n[1] >= 0;
  const ray = add([0, 0, -1], n, 2*n[2]);
  const rays = s.lit && !overhead && s.projected > 0.01;
  const matrix = `matrix(${u[0]} ${up(u)} ${across[0]} ${up(across)} ${x} ${y})`;
  return <svg className={styles.mirror} viewBox="-177 -155 354 310" role="img"
    aria-label={`${overhead ? "Looking from the Sun" : "Oblique view"} at the mirror. ${s.lit ? (n[2] >= 0 ? "Front lit" : "Back lit") : "In darkness"}. Projected area ${s.projected.toFixed(2)} square metres. Pressure centre ${offset*100} centimetres along the marked axis.`}>
    <defs>
      <linearGradient id={foil} x1="0" y1="0" x2="1" y2="0.8">
        <stop stopColor="#6e8caa"/><stop offset=".32" stopColor="#d1e2ef"/>
        <stop offset=".53" stopColor="#f8fbff"/><stop offset=".85" stopColor="#aec7dc"/><stop offset="1" stopColor="#7895b1"/>
      </linearGradient>
    </defs>
    {overhead ? <g stroke="#8299ad" opacity=".5" fill="none" strokeDasharray="2 4">
      {[-87, -43.5, 0, 43.5, 87].map(d => <path key={d} d={`M${d} -136V136M-136 ${d}H136`} />)}
    </g> : <g stroke={gold} fill={gold} opacity={s.lit ? .6 : 0}>
      {[-144,-96,-48,0,48,96,144].map(dx => <path key={dx} d={`M${dx} -151v37m0 0l-3 -7h6Z`} />)}
    </g>}
    <g transform={matrix}>
      <rect x="-87" y="-87" width="174" height="174" fill={`url(#${foil})`} />
      <path d="M-87 -87H87L0 0Z" fill="white" opacity=".45" />
      <path d="M-87 -87V87L0 0Z" fill="#274b78" opacity=".23" />
      <path d="M-87 87H87L0 0Z" fill="#406a8a" opacity=".12" />
      <rect x="-87" y="-87" width="174" height="174" fill={front ? "#183c64" : "#915529"}
        fillOpacity={s.lit ? (front ? .05 : .45) : .72} stroke="#163456" strokeWidth="1.7" vectorEffect="non-scaling-stroke" />
      <path d="M-87 0H87M0 -87V87M-87 -87L87 87M-87 87L87 -87" stroke="#38536f" strokeWidth="2.8" />
      <path d="M-87 0H87M0 -87V87M-87 -87L87 87M-87 87L87 -87" stroke="white" strokeWidth=".9" />
      <path d="M87 -87H63V-82H82V-63H87ZM87 -6L76 0 87 6Z" fill="#0a203c" />
    </g>
    <path d={`M0 0L${x} ${y}`} stroke="var(--ink)" strokeWidth="3" />
    <g transform={`translate(${x} ${y})`}>
      {rays && <g stroke={gold} strokeWidth="2" fill={gold}>
        <path d={`M0 ${-152-y}V0M0 -42l-4 -9h8Z`} />
        <g transform={`rotate(${Math.atan2(up(ray), ray[0])*180/Math.PI})`}>
          <path d={`M0 0H${133*Math.hypot(ray[0],up(ray))}m0 0l-9 -4v8Z`} />
        </g>
      </g>}
      {arrow(force[0]*3.45e6, up(force)*3.45e6, purple)}
    </g>
    {arrow(across[0]*torque*15e6, up(across)*torque*15e6, blue, true)}
    <circle r="5" fill="var(--ink)" stroke="white" strokeWidth="1.5" />
    <circle cx={x} cy={y} r={offset ? 4.5 : 7} fill={offset ? "white" : "none"} stroke={purple} strokeWidth="2.5" />
  </svg>;
}

const sideX = (r: Vector) => 147 + r[0]*62;
const sideY = (r: Vector) => 24 - r[2]*62;
const point = (r: Vector) => `${sideX(r).toFixed(2)},${sideY(r).toFixed(2)}`;

function Track({ run, time, s, offset }: { run: Run; time: number; s: Frame; offset: number }) {
  const trail = useMemo(() => run.states.filter((_, i) => i%6 === 0).map(a => point(a.r)), [run]);
  const { r, reference, u, across } = s;
  // Project the four corners separately: an edge-on sheet has a singular
  // transform, which would make an SVG rectangle disappear entirely.
  function corner(a: number, b: number) {
    const x = (a+offset)*u[0] + b*across[0];
    const z = (a+offset)*u[2] + b*across[2];
    return `${12*x},${-12*z}`;
  }
  return <svg className={styles.track} viewBox="0 0 192 240" role="img"
    aria-label={`Side view of the flight. ${(-r[0]).toFixed(2)} metres left and ${(-r[2]).toFixed(2)} metres down. Fixed normal: ${(-reference[0]).toFixed(2)} left and ${(-reference[2]).toFixed(2)} down.`}>
    <g stroke="#c0cfdb" fill="none">
      {[24, 86, 148, 210].map(y => <path key={y} d={`M9 ${y}H161`}/>)}
      {[23, 85, 147].map(x => <path key={x} d={`M${x} 16V218`}/>)}
    </g>
    <g fontSize="14" fill="var(--muted)">
      <text x="99" y="16">Start</text>
      <text x="85" y="236" textAnchor="middle">1 m left</text>
      <text x="166" y="91">1 m</text><text x="166" y="153">2 m</text><text x="166" y="215">3 m</text>
    </g>
    <path d={`M147 24L${point(reference)}`} stroke="var(--muted)" strokeDasharray="5 4" strokeWidth="2" />
    <circle cx={sideX(reference)} cy={sideY(reference)} r="5" fill="white" stroke="var(--muted)" strokeWidth="2" />
    <polyline points={`${trail.slice(0, Math.floor(time/6)+1).join(" ")} ${point(r)}`} fill="none" stroke="var(--ink)" strokeWidth="2.5" />
    <g transform={`translate(${point(r)})`}>
      <polygon points={`${corner(-1,-1)} ${corner(1,-1)} ${corner(1,1)} ${corner(-1,1)}`}
        fill="#aac7db" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
      <circle r="4.2" fill="var(--ink)" stroke="white" />
    </g>
  </svg>;
}

export default function FreeMirror() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 16);
  const [offset, setOffset] = useState(-0.2);
  const [rpm, setRpm] = useState(0);
  const [shutter, setShutter] = useState(false);
  const [overhead, setOverhead] = useState(false);
  const run = useMemo(() => flight({ offset, rpm, shutter }), [offset, rpm, shutter]);
  const elapsed = clock.progress * duration;
  const time = Math.abs(elapsed - Math.round(elapsed)) < 1e-10 ? Math.round(elapsed) : elapsed;
  const s = run.at(time);
  const gap = Math.hypot(...add(s.r, s.reference, -1));
  const side = s.force[0] * 1e6;
  return <figure ref={figure} data-animation="free-mirror" className={styles.lab}>
    <div className={styles.row}>
      <div role="group" aria-label="Pressure centre offset" className={styles.choices}>
        {[-.2, 0, .2].map(d => <button type="button" key={d} aria-pressed={offset === d} onClick={() => { clock.pause(); setOffset(d); }}>
          {d < 0 ? "−20 cm" : d > 0 ? "+20 cm" : "Centred"}
        </button>)}
      </div>
      <label>Initial spin <select value={rpm} onChange={e => { clock.pause(); setRpm(Number(e.target.value)); }}>
        <option value={0}>None</option><option value={0.05}>0.05 rpm</option><option value={0.5}>0.5 rpm</option>
      </select></label>
    </div>
    <div className={styles.stage}>
      <div className={styles.closeup}>
        <div className={styles.row}>
          <strong>{!s.lit ? "In darkness" : s.n[2] >= 0 ? "Front lit" : "Back lit"}</strong>
          <button type="button" className={styles.view} aria-pressed={overhead} onClick={() => setOverhead(!overhead)}>View from Sun</button>
        </div>
        <Mirror s={s} offset={offset} overhead={overhead} />
      </div>
      <div className={styles.course}>
        <strong>Flight from the side</strong>
        <Track run={run} s={s} time={time} offset={offset} />
        <span>{(100*gap).toFixed(1)} cm apart in space</span>
      </div>
      <div className={styles.metrics}>
        <span>Area to Sun <b>{s.projected.toFixed(2)} m²</b></span>
        <span style={{color: purple}}>Force <b>{(Math.hypot(...s.force)*1e6).toFixed(2)} µN</b></span>
        <span style={{color: blue}}>Torque <b>{(Math.abs(s.torque)*1e6).toFixed(2)} µN·m</b></span>
        <span>Out of plane <b>{(Math.abs(s.r[1])*100).toFixed(1)} cm</b></span>
      </div>
    </div>
    <div className="text-sm text-(--muted)">Pressure centre: {offset ? `${offset > 0 ? "+" : "−"}20 cm` : "centred"} · Initial spin: {rpm} rpm</div>
    <div className={styles.transport}>
      <button type="button" className={styles.play} onClick={clock.playing ? clock.pause : clock.play}>
        {clock.playing ? "Pause" : time === duration ? "Replay" : time ? "Resume" : "Release"}
      </button>
      <input aria-label="Flight time" type="range" min={0} max={duration} value={Math.floor(time)} aria-valuetext={`${Math.floor(time)} seconds`}
        onChange={e => clock.seek(e.target.valueAsNumber/duration)} />
      <span>{clockText(time)} / 8:00</span>
    </div>
    <div className={styles.row}>
      <label><input type="checkbox" checked={shutter} onChange={e => { clock.pause(); setShutter(e.target.checked); }} /> Cut light at 5:00</label>
      <div className={styles.jump}>{[0, cutoff, duration].map(t => <button key={t} type="button" onClick={() => clock.seek(t/duration)}>{clockText(t)}</button>)}</div>
    </div>
    <p><b>{!s.lit ? "No light pressure" : Math.abs(side) < .005 ? "Sideways push below 0.005 µN" : `Pushing ${side < 0 ? "left" : "right"} at ${Math.abs(side).toFixed(2)} µN`}</b>{time ? `, moving ${s.v[0] < 0 ? "left" : "right"} at ${Math.abs(s.v[0]*1000).toFixed(2)} mm/s.` : ", starting from rest."}</p>
    <figcaption>
      The close-up follows the black centre of mass. Gold rays meet at the white centre of pressure. Purple shows force, blue the torque axis. Both arrows shorten when they point towards you. The side view follows the black point against a metre grid, with the sail drawn small. The open circle keeps the initial pointing. Eight minutes play in sixteen seconds.
    </figcaption>
  </figure>;
}
