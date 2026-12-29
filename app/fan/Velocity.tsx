"use client";

import { useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { hub, inlet } from "./model";
import styles from "./velocity.module.css";

const hot = "#a83e11";
const blades = Array.from({ length: 18 }, (_, i) => (
  <path key={i} transform={`rotate(${20 * i})`} d="M-4 -29 Q-18 -62 -10 -99 A100 100 0 0 1 18 -98 Q-5 -60 4 -29 Z" />
));

function Control({ name, unit, min, max, step, value, change }: {
  name: string; unit: string; min: number; max: number; step: number;
  value: number; change: (value: number) => void;
}) {
  return <label>
    {name} <b>{value} {unit}</b>
    <input type="range" min={min} max={max} step={step} value={value}
      aria-label={name} aria-valuetext={`${value} ${unit}`}
      onChange={e => change(e.currentTarget.valueAsNumber)} />
  </label>;
}

export default function Velocity() {
  const figure = useRef<HTMLElement>(null);
  const { progress, playing, play, pause, seek } = usePlayback(figure, 7, { poster: 1 });
  const [rpm, setRpm] = useState(2900);
  const [axial, setAxial] = useState(200);
  const [kelvin, setKelvin] = useState(288);
  const radius = hub + (1 - hub) * progress;
  const { blade, relative, mach, sound, sonicRadius } = inlet(rpm, axial, kelvin, radius);
  const color = mach > 1 ? hot : "var(--blue)";
  const scale = 0.54;
  const x = 260 - blade * scale;
  const y = 40 + axial * scale;
  const arc = sound * scale;
  const edge = Math.min(1, sonicRadius) * 100;

  return <figure ref={figure} data-animation="fan-radius" className={styles.lab}>
    <div className={styles.views}>
      <div>
        <svg viewBox="0 0 300 250" role="img" aria-label="Fan face. The dotted circle samples one radius. Orange marks supersonic relative inflow.">
          <g transform="translate(150 124)">
            <circle r="104" fill="white" stroke="var(--ink)" strokeWidth="3" />
            <g fill="#b6c6df" stroke="#637996">{blades}</g>
            <circle r={100 * hub} fill="var(--ink)" />
            <circle r={(100 + edge) / 2} stroke={hot} strokeOpacity=".74" strokeWidth={100 - edge} fill="none" />
            <circle r={100 * radius} stroke="var(--ink)" strokeWidth="2" strokeDasharray="3 3" fill="none" />
            <path d={`M0 0 V${-100 * radius}`} stroke="white" strokeWidth="4" />
            <circle cy={-100 * radius} r="6" fill={color} stroke="white" strokeWidth="2" />
            <text fill="white" y="15" textAnchor="middle">Hub</text>
          </g>
        </svg>
        {sonicRadius > 1 ? "Subsonic inflow across the blade" : `Mach 1 at ${edge.toFixed(1)} cm from the axis`}
      </div>
      <div>
        <svg viewBox="0 0 300 250" role="img" aria-label={`Blade speed ${blade.toFixed(1)}, axial air speed ${axial}, relative air speed ${relative.toFixed(1)} metres per second.`}>
          <defs>
            <marker id="fan-arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
              <path d="M0 0 L4 2.5 L0 5Z" fill="var(--ink)" />
            </marker>
          </defs>
          <path d={`M260 40 h${-arc} A${arc} ${arc} 0 0 0 260 ${40 + arc} Z`} fill="white" />
          <path d={`M${260 - arc} 40 A${arc} ${arc} 0 0 0 260 ${40 + arc}`} stroke="var(--muted)" fill="none" strokeDasharray="5 4" strokeWidth="2" />
          <g stroke="var(--ink)" strokeWidth="2.5" markerEnd="url(#fan-arrow)">
            <line x1={x} y1="40" x2="260" y2="40" />
            <line x1={x} y1="40" x2={x} y2={y} />
          </g>
          <line x1="260" y1="40" x2={x} y2={y} stroke={color} strokeWidth="3.5" />
          <path transform={`translate(${x} ${y}) rotate(${Math.atan2(y - 40, x - 260) * 180 / Math.PI})`} d="M0 0 L-14 -6 V6Z" fill={color} />
          <g fill="var(--ink)" textAnchor="middle">
            <text x="207" y="25">Blade {blade.toFixed(1)} m/s</text>
            <text transform={`translate(${x - 12} ${(40 + y) / 2}) rotate(-90)`}>Air</text>
            <text x="150" y="247" fill="var(--muted)">Sound {sound.toFixed(1)} m/s</text>
          </g>
        </svg>
        <strong style={{ color }}>Relative: {relative.toFixed(1)} m/s · M {mach.toFixed(3)}</strong>
      </div>
    </div>
    <div className={styles.controls}>
      <Control name="Radius" unit="cm" min={30} max={100} step={0.1} value={Number((100 * radius).toFixed(1))} change={v => seek((v / 100 - hub) / (1 - hub))} />
      <Control name="Axial air speed" unit="m/s" min={80} max={240} step={5} value={axial} change={setAxial} />
      <Control name="Fan speed" unit="rpm" min={1800} max={3600} step={50} value={rpm} change={setRpm} />
      <Control name="Static temperature" unit="K" min={220} max={315} step={1} value={kelvin} change={setKelvin} />
    </div>
    <button type="button" onClick={playing ? pause : play}>{playing ? "Pause scan" : progress > 0 && progress < 1 ? "Resume scan" : "Scan hub to tip"}</button>
    <button type="button" onClick={() => { seek(1); setRpm(2900); setAxial(200); setKelvin(288); }}>Reset</button>
    <figcaption>The dot picks out a blade section. The black arrows show its velocity and the air velocity in the casing frame. The diagonal runs from one arrowhead to the other. If it reaches beyond the dashed sound-speed arc, the section lies in the orange band. The scan moves a measuring point, not the blades.</figcaption>
  </figure>;
}
