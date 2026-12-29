"use client";

import { useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { entry, exit, missing, rad } from "./lap";
import { Sail, signed, Tilt, Transport } from "./Plates";
import css from "./eclipse.module.css";

const height = 216;
const radius = height / (2 * Math.sin(entry * rad));
const edge = 97;
const centre = edge - radius * Math.cos(entry * rad);
const arc = `M${edge} 27A${radius} ${radius} 0 0 0 ${edge} 243`;
const width = "#204abb";
const drop = "#94396e";

function Reflection({ tilt }: { tilt: number }) {
  const magnitude = 80 * Math.cos(tilt * rad) ** 2;
  const horizontal = -magnitude * Math.cos(tilt * rad);
  const vertical = -magnitude * Math.sin(tilt * rad);
  return <g transform="translate(246 111)">
    {[-17, 0, 17].map(y => {
      const x = -y * Math.tan(tilt * rad);
      return <g key={y} transform={`translate(${x} ${y})`} fill="none" stroke="#a5680f" strokeWidth="1.5">
        <path d={`M${104 - x} 0H0 M75 -4l-7 4 7 4`} />
        <path transform={`rotate(${2 * tilt})`} d="M0 0H81M37 -4l7 4 -7 4" />
      </g>;
    })}
    <g transform="scale(1.35)"><Sail tilt={tilt} /></g>
    <path d={`M0 0H${horizontal}`} stroke={width} strokeWidth="3" />
    {tilt !== 0 && <path d={`M${horizontal} 0v${vertical}`} stroke={drop} strokeWidth="3" />}
    <path d={`M0 -2H${magnitude - 12}V-6L${magnitude} 0 ${magnitude - 12} 6V2H0Z`}
      transform={`rotate(${180 + tilt})`} fill="var(--ink)" />
    <circle r="3" fill="var(--ink)" />
  </g>;
}

export default function Chord() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 7);
  const [tilt, setTilt] = useState(30);
  const fraction = clock.progress;
  const phase = entry + fraction * (exit - entry);
  const x = centre + radius * Math.cos(phase * rad);
  const y = 135 - radius * Math.sin(phase * rad);
  const part = missing(tilt, fraction);
  const left = Math.round(part.left / 1000);
  const down = Math.round(part.down / 1000);
  const description = `${left} km left and ${down} km down from entry. The missing light would have done ${signed(part.total)} joules per kilogram.`;
  const readout = fraction === 1 ? "Exit Q" : fraction === 0 ? "Entry P" : `${phase.toFixed(0)}°`;

  return <figure className={`${css.plate} ${css.paper}`} data-animation="shadow-chord" ref={figure}>
    <div className={css.study}>
      <svg viewBox="0 0 360 270" role="img" aria-label={`${description} The mirror would push left${tilt ? tilt > 0 ? " and up" : " and down" : ""}.`}>
        <defs>
          <pattern id="cut-hatching" patternUnits="userSpaceOnUse" width="6" height="6">
            <path d="M0 6L6 0" stroke="#c8d3e1" strokeWidth=".8" />
          </pattern>
        </defs>
        <path d="M0 27H97V243H0Z" fill="url(#cut-hatching)" />
        <path d="M0 27H128M0 243H128" stroke="#a5680f" />
        <path d={arc} fill="none" stroke="var(--muted)" strokeWidth="1.8" strokeDasharray="4 4" />
        <path d="M97 27V243" stroke={drop} strokeDasharray="2 3" />
        <path d={arc} fill="none" pathLength="1" stroke="var(--ink)" strokeWidth="3" strokeDasharray={`${fraction} 1`} />
        <path d={`M97 27L${x} ${y}`} stroke="var(--ink)" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d={`M97 27V${y}`} stroke={drop} strokeWidth="4" />
        {y > 40 && <path d={`M91 ${y - 11}l6 11 6 -11Z`} fill={drop} />}
        <path d={`M97 ${y}H${x}`} stroke={width} strokeWidth="4" />
        <g fill="var(--ink)" fontFamily="var(--serif)" fontSize="18" fontStyle="italic">
          <text x="107" y="21">P</text><text x="107" y="261">Q</text>
          <circle cx="97" cy="27" r="3.5" /><circle cx="97" cy="243" r="3.5" />
        </g>
        <circle cx={x} cy={y} r="6" stroke="white" strokeWidth="2" fill="var(--ink)" />
        <Reflection tilt={tilt} />
        <g fill="var(--ink)" fontSize="15" textAnchor="middle">
          <text x="244" y="224">If the light reached it</text>
          <text x="244" y="246" fontWeight="600">Push {tilt > 0 ? "up and left" : tilt < 0 ? "down and left" : "to the left"}</text>
        </g>
      </svg>
      <div className={css.bill}>
        <Tilt tilt={tilt} set={value => { clock.pause(); setTilt(value); }} />
        <div style={{ color: width }}><span>{left} km left</span><strong>{signed(part.horizontal)} J/kg</strong></div>
        <div style={{ color: drop }}><span>{down} km down</span><strong>{signed(part.vertical)} J/kg</strong></div>
        <div><span>Missing work since P</span><strong>{signed(part.total)} J/kg</strong></div>
        <div><span>{fraction === 1 ? "Full effect at Q" : "Effect so far"}</span><strong>{signed(-part.total)} J/kg</strong></div>
      </div>
    </div>
    <Transport clock={clock} name="shadow crossing" label="Progress from P to Q" description={description}
      max={100} step={1} value={readout} />
    <div className={css.steps} role="group" aria-label="Inspect the dark arc">
      <button type="button" onClick={() => clock.seek(0)}>Entry P</button>
      <button type="button" onClick={() => clock.seek(.5)}>Midnight</button>
      <button type="button" onClick={() => clock.seek(1)}>Exit Q</button>
    </div>
    <figcaption>On the left, the dot takes the curved route. The straight line measures displacement from P. On the right, the gold rays and black push show what Earth blocks. The shadow subtracts that work.</figcaption>
  </figure>;
}
