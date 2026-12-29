"use client";

import { useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { encounter, end, snapshot, sonic, sound, speed } from "./motion";
import styles from "./pulse.module.css";

const blue = "var(--blue)", copper = "var(--copper)";
const x = (metres: number) => 20 + metres / 6;
const time = (seconds: number) => 46 + seconds * 58;
const y = (velocity: number) => 64 + (sound - velocity) / 4;
const seconds = (value: number) => `${value.toFixed(4)} s`;

export default function Pulse() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 15, { poster: sonic / end });
  const [emission, setEmission] = useState(0);
  const [braking, setBraking] = useState(85);
  const hit = encounter(emission, braking);
  const t = end * clock.progress;
  const { source, origin, radius, earned, lost } = snapshot(t, emission, braking);
  const gap = earned - lost;
  const front = x(origin + radius);
  const v = (at: number) => y(speed(at, braking));
  const until = Math.min(t, sonic);
  const status = t < emission ? "Before emission" : t === emission ? "Pulse emitted" :
    hit !== null && Math.abs(t - hit) < 1e-8 ? "Front meets source" :
    `${gap > 0 ? "Source" : "Front"} ahead by ${Math.abs(gap) < .05 ? "<0.1" : Math.abs(gap).toFixed(1)} m`;

  return <figure className={styles.pulse} ref={figure} data-animation="pulse-interception">
    <div className={styles.row}>
      <span>Emit at</span>
      <div role="group" aria-label="Emission time">
        {[0, .5, 1, 1.5].map(at => <button key={at} type="button" aria-pressed={emission === at}
          onClick={() => { setEmission(at); clock.seek(sonic / end); }}>{at} s</button>)}
      </div>
    </div>
    <label className={styles.range}>Braking after Mach 1
      <input type="range" min={20} max={85} step={5} value={braking} aria-valuetext={`${braking} metres per second squared`}
        onChange={e => { setBraking(e.target.valueAsNumber); clock.seek(Math.max(t, sonic) / end); }} />
      <span>{braking} m/s²</span>
    </label>
    <svg className={styles.view} viewBox="0 0 420 144" role="img" aria-label={`Source at ${source.toFixed(1)} metres. ${status}.`}>
      <path d="M8 72H410" stroke="currentColor" opacity=".35" />
      {[0, 500, 1000, 1500, 2000].map(m => <g key={m} transform={`translate(${x(m)} 72)`}>
        <path d="M0 -4V4" stroke="currentColor" />
        <text y="58" textAnchor="middle">{m}{m === 2000 ? " m" : ""}</text>
      </g>)}
      {t >= emission && <g stroke={blue} fill="none">
        <circle cx={x(origin)} cy="72" r={radius / 6} strokeWidth="2.2" />
        <path d={`M${x(origin)} 72H${front}`} strokeDasharray="3 3" />
        <path d={`M${x(origin)-4} 68l8 8m0 -8l-8 8`} strokeWidth="1.6" />
        <path d={`M${front} 59V85`} strokeWidth="3" />
        <path d={`M${front} 45V37H${x(source)}V45`} stroke="currentColor" />
      </g>}
      <circle cx={x(source)} cy="72" r="6" fill={copper} stroke="white" strokeWidth="1.6" />
    </svg>
    <div className={styles.row}><b>{status}</b><span>Mach {(speed(t, braking) / sound).toFixed(2)}</span></div>
    <svg className={styles.view} viewBox="0 0 420 177" role="img" aria-label={`Source gained ${earned.toFixed(1)} metres. Sound gained ${lost.toFixed(1)} metres.`}>
      <path d="M46 10V149H394M46 64H394" fill="none" stroke="currentColor" opacity=".4" />
      {t > emission && <path d={`M${time(emission)} 64V${v(emission)}L${time(until)} ${v(until)}V64Z`} fill={copper} opacity=".32" />}
      {t > sonic && <path d={`M${time(sonic)} 64L${time(t)} ${v(t)}V64Z`} fill={blue} opacity=".28" />}
      <path d={`M46 ${v(0)}L${time(sonic)} 64L394 ${v(end)}`} fill="none" stroke={copper} strokeWidth="2" />
      <path d="M46 64H394" stroke={blue} strokeWidth="1.6" />
      <path d={`M${time(t)} 12V149`} stroke="currentColor" strokeDasharray="3 3" />
      <circle cx={time(t)} cy={v(t)} r="4" fill={copper} />
      <text x="37" y="25" textAnchor="end">510</text>
      <text x="37" y="68" textAnchor="end">340</text>
      <text x="37" y="152" textAnchor="end">0</text>
      <text x="394" y="25" textAnchor="end" fill={copper}>Source · {speed(t, braking).toFixed(0)} m/s</text>
      <text x="394" y="54" textAnchor="end" fill={blue}>Sound · 340 m/s</text>
      {[0, 1, 2, 3, 4, 5, 6].map(at => <text key={at} x={time(at)} y="168" textAnchor="middle">{at}{at === end ? " s" : ""}</text>)}
    </svg>
    <div className={styles.row}><span style={{color: copper}}>Source +{earned.toFixed(1)} m</span><span style={{color: blue}}>Sound +{lost.toFixed(1)} m</span></div>
    <div className={styles.range}>
      <button type="button" className={styles.play} onClick={clock.playing ? clock.pause : clock.play}>{clock.playing ? "Pause" : t === end ? "Replay" : "Play"}</button>
      <input type="range" aria-label="Flight time" aria-valuetext={`${seconds(t)}. ${status}`} min={0} max={600} value={Math.round(100*t)} onChange={e => clock.seek(e.target.valueAsNumber / 600)} />
      <span>{seconds(t)}</span>
    </div>
    <div className={styles.row}>
      <button type="button" onClick={() => clock.seek(sonic / end)}>Mach 1 · 2 s</button>
      {hit === null ? <span>No meeting by 6 s</span> : <button type="button" onClick={() => clock.seek(hit / end)}>Meet · ≈ {seconds(hit)}</button>}
    </div>
    <figcaption>The dot is the source. The blue arc is a slice through the expanding sphere, centred on the cross. The shaded areas count metres gained since emission. Jump to Mach 1 or to the meeting, then change the braking.</figcaption>
  </figure>;
}
