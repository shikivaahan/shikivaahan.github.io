"use client";

import { useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { profiles, resolveEdge } from "./forces";
import styles from "./edge.module.css";

const x = (i: number) => 32 + 86 * i;
const blue = "var(--blue)", rust = "#a33f12";
const signed = (force: number) => force > 0 ? `+${force}` : force < 0 ? `−${-force}` : "0";

function Arrow({ force }: { force: number }) {
  if (!force) return null;
  const h = Math.abs(force) * 13;
  const tip = Math.min(h, 8);
  const color = force > 0 ? blue : rust;
  return <g transform={`scale(1 ${force > 0 ? -1 : 1})`}>
    <path d={`M0 0V${h - tip / 2}`} stroke={color} strokeWidth="2.6" />
    <path d={`M0 ${h}l-5 ${-tip}h10Z`} fill={color} />
  </g>;
}

export default function Edge() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 8, { poster: .5 });
  const [profile, setProfile] = useState<keyof typeof profiles>("Uniform");
  const twist = profiles[profile];
  const { nodes, resolved, cancelled } = resolveEdge(twist, clock.progress);
  const stage = resolved < 1 ? "Twists" : cancelled === 0 ? "Force pairs" : "Cancellation";
  const forces = nodes.map(n => signed(n.net)).join(", ");

  return <figure className={styles.edge} ref={figure} data-animation="plate-edge-couples">
    <div role="group" aria-label="Twist per unit length" className={styles.row}>
      {(["Uniform", "Rising", "Falling"] as const).map(name => <button key={name} type="button"
        aria-pressed={profile === name} onClick={() => { setProfile(name); clock.seek(1); }}>{name}</button>)}
    </div>
    <svg viewBox="0 0 424 270" role="img" aria-label={`Twist in newtons: ${twist.join(", ")}. ${stage}. ${resolved === 1 ? `Net forces from left to right in newtons: ${forces}.` : "Clockwise couples become upward forces at each start and downward forces at each end."}`}>
      <text x="14" y="21">Twist per unit length (N)</text>
      <path d="M32 135l26 -96h344l-26 96Z" fill="currentColor" opacity=".055" />
      {twist.map((t, i) => <g key={i} transform={`translate(${x(i)} 135)`}>
        <path d="M0 0l26 -96h86l-26 96Z" fill={blue} fillOpacity={t * .035} stroke="currentColor" strokeOpacity=".24" />
        <text x="63" y="-72" textAnchor="middle">{t}</text>
        <g transform="translate(43 0)" opacity={1 - resolved}>
          <path d="M-13 14A19 19 0 1 1 18 6" stroke="currentColor" strokeWidth="2" fill="none" />
          <path d="M14 14l-1 -12 10 5Z" />
        </g>
      </g>)}
      <path d="M32 135H376v6H32Z" fill="currentColor" opacity=".35" />
      <path d="M32 135H376" stroke="currentColor" strokeWidth="2" />
      {nodes.map(({ up, down, net }, i) => <g key={i} transform={`translate(${x(i)} 135)`}>
        <Arrow force={up} /><Arrow force={-down} />
        <circle r="3" />
        {resolved === 1 && <text y="119" textAnchor="middle" fill={net > 0 ? blue : net < 0 ? rust : "currentColor"}>{signed(net)}</text>}
      </g>)}
      {resolved === 1 ? <text x="14" y="227">Net force at each point (N)</text> :
        <text x="212" y="237" textAnchor="middle">{Math.round(100 * resolved)}% of each twist replaced by forces</text>}
    </svg>
    <div className={styles.row}>
      <button className={styles.play} type="button" onClick={clock.playing ? clock.pause : clock.play}>
        {clock.playing ? "Pause" : clock.progress === 1 ? "Replay" : "Play"}
      </button>
      <input type="range" aria-label="Resolve twisting moments" min="0" max="100" value={Math.round(clock.progress * 100)}
        aria-valuetext={stage} onChange={e => clock.seek(e.target.valueAsNumber / 100)} />
    </div>
    <div className={styles.row}>
      <button type="button" onClick={() => clock.seek(0)}>Twists</button>
      <button type="button" onClick={() => clock.seek(.5)}>Force pairs</button>
      <button type="button" onClick={() => clock.seek(1)}>Remainder</button>
    </div>
    <figcaption>Looking towards the plate from outside its front edge. Up is positive. Each bay spans 25 cm. Play the substitution or jump between steps. Switch to Rising and watch the three interior points when you replay.</figcaption>
  </figure>;
}
