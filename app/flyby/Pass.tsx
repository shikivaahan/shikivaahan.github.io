"use client";

import { useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { encounter, excess, planetRadius, planetSpeed } from "./encounter";
import css from "./diagram.module.css";

const km = 22 / 10000;
const speed = 10;
const start = 22;
const centre = start + speed * planetSpeed;
const baseline = 156;
const windowSeconds = 9000;
const rust = "#a23e1a";

function Arrow({ x, y, dx, dy, color }: {
  x: number; y: number; dx: number; dy: number; color: string;
}) {
  const length = Math.hypot(dx, dy);
  return <g transform={`translate(${x} ${y}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})`}>
    <line x2={length - 6} stroke={color} strokeWidth="2.6" />
    <path transform={`translate(${length} 0)`} d="M0 0 -10 -4 -10 4Z" fill={color} />
  </g>;
}

export default function Pass() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 14, { poster: .5 });
  const [side, setSide] = useState<1 | -1>(1);
  const [radius, setRadius] = useState(10000);
  const pass = useMemo(() => encounter(radius, side), [radius, side]);
  const track = useMemo(() => Array.from({ length: 181 }, (_, i) => {
    const p = pass.state(windowSeconds * (i / 180 - .5));
    return `${p.x * km},${-p.y * km}`;
  }).join(" "), [pass]);
  const seconds = (clock.progress - .5) * windowSeconds;
  const p = pass.state(seconds);
  const x = km * p.x, y = -km * p.y;
  const dx = speed * p.ux, dy = -speed * p.uy;
  const change = pass.departure - pass.arrival;
  const minutes = `${(seconds / 60).toFixed(1)} min`;

  return <figure ref={figure} className={css.diagram} data-animation="flyby-turn">
    <div className={css.options}>
      <div role="group" aria-label="Pass relative to planet motion">
        <button aria-pressed={side === 1} onClick={() => setSide(1)}>Pass behind</button>
        <button aria-pressed={side === -1} onClick={() => setSide(-1)}>Pass ahead</button>
      </div>
      <label>Closest radius <b>{radius.toLocaleString("en-US")} km</b>
        <input type="range" min="8000" max="20000" step="500" value={radius}
          onChange={event => setRadius(+event.target.value)} />
      </label>
    </div>
    <div className={css.views}>
      <div>
        <strong>Path relative to planet</strong>
        <svg viewBox="-140 -134 280 262" role="img" aria-label={`Probe ${Math.round(p.r)} km from the centre. Asymptotic turn ${(pass.turn * 180 / Math.PI).toFixed(1)} degrees.`}>
          <polyline points={track} stroke="var(--blue)" fill="none" strokeWidth="1.7" />
          <line x2={x} y2={y} stroke="var(--muted)" strokeDasharray="3 3" />
          <circle r={planetRadius * km} fill="var(--ink)" />
          <circle r="2" fill="white" />
          <Arrow x={x} y={y} dx={p.ux * 2.4} dy={-p.uy * 2.4} color="var(--blue)" />
          <circle cx={x} cy={y} r="5" stroke="white" strokeWidth="1.5" fill="var(--blue)" />
        </svg>
        Turn {(pass.turn * 180 / Math.PI).toFixed(1)}° · Radial {p.radial.toFixed(2)} km/s
      </div>
      <div>
        <strong>Velocity relative to Sun</strong>
        <svg viewBox="0 0 280 262" role="img" aria-label="The planet's rightward velocity plus the probe's blue relative velocity gives the rust-coloured solar velocity.">
          <circle cx={centre} cy={baseline} r={speed * excess} stroke="var(--muted)" strokeDasharray="4 4" fill="none" />
          <path d={`M${centre} ${baseline - speed * excess} V${baseline} l${speed * pass.outX} ${-speed * pass.outY}`} stroke="var(--muted)" strokeDasharray="2 3" fill="none" />
          <circle cx={centre} cy={baseline - speed * excess} r="4" fill="var(--ink)" />
          <rect x={centre + speed * pass.outX - 4} y={baseline - speed * pass.outY - 4} width="8" height="8" fill="var(--ink)" />
          <Arrow x={start} y={baseline} dx={speed * planetSpeed} dy={0} color="var(--ink)" />
          <Arrow x={centre} y={baseline} dx={dx} dy={dy} color="var(--blue)" />
          <Arrow x={start} y={baseline} dx={speed * planetSpeed + dx} dy={dy} color={rust} />
          <circle cx={start} cy={baseline} r="3" fill="var(--ink)" />
          <g fontSize="13" fill="var(--ink)" stroke="var(--wash)" strokeWidth="5" paintOrder="stroke">
            <text x="82" y="177" textAnchor="middle">Planet 12 km/s</text>
            <text x={centre} y="255" textAnchor="middle">8 km/s circle</text>
          </g>
        </svg>
        <span className={css.blue}>Planet {p.relative.toFixed(2)}</span> · <span className={css.rust}>Sun {p.solar.toFixed(2)} km/s</span>
      </div>
    </div>
    <div className={css.clock}>
      <button onClick={clock.playing ? clock.pause : clock.play}>{clock.playing ? "Pause" : clock.progress === 1 ? "Replay" : "Play"}</button>
      <input type="range" min="0" max="1000" value={Math.round(clock.progress * 1000)}
        aria-label="Time from closest approach" aria-valuetext={minutes}
        onChange={event => clock.seek(+event.target.value / 1000)} />
      <span>{minutes}</span>
    </div>
    <div className={css.jump}>
      <button onClick={() => clock.seek(0)}>Inbound</button>
      <button onClick={() => clock.seek(.5)}>Closest approach</button>
      <button onClick={() => clock.seek(1)}>Outbound</button>
    </div>
    <div className={css.result} aria-live="polite">
      <span>At infinity, relative to planet: <b>{excess} km/s both ways</b></span>
      <span>Patched solar speed: <b>{pass.arrival.toFixed(2)} to {pass.departure.toFixed(2)} km/s</b> ({change > 0 ? "+" : ""}{change.toFixed(2)})</span>
    </div>
    <figcaption>Playback covers 150 minutes in 14 seconds. The dashed radius follows the probe. In velocity space the round mark is arrival at infinity, the square is departure. The live blue arrow extends beyond their circle throughout the finite pass.</figcaption>
  </figure>;
}
