"use client";

import { useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { compare } from "./model";
import styles from "./tubes.module.css";

const turn = Math.PI * 2;
const blue = "var(--blue)";
const copper = "#a33f19";
const mesh = Array.from({ length: 17 }, (_, i) => i / 16);
const samples = Array.from({ length: 97 }, (_, i) => i / 96);
const fullLoad = compare(1, 0.3);

// Orthographic projection. The slit is at the front, with the two lips at s=0,1.
function Tube({ angle, slip, wall, stress }: {
  angle: number; slip?: number; wall: number; stress: number;
}) {
  const open = slip !== undefined;
  const colour = open ? copper : blue;
  function point(s: number, height: number) {
    const a = turn * s + angle * height;
    const rise = (slip ?? 0) * (0.5 - s) * 32;
    return `${92 + 70 * Math.sin(a)},${146 - 97 * height + 31 * Math.cos(a) - 3.14 * rise}`;
  }
  const degrees = angle * 360 / turn;
  return <div className={styles.tube} style={{ color: colour }}>
    <strong>{open ? "Slit" : "Intact"}</strong>
    <div>{degrees.toFixed(open ? 2 : 4)}°</div>
    <svg viewBox="0 0 184 256" width="100%" aria-hidden="true">
      <g fill="none" stroke="currentColor">
        {[0, 1].map(h => <ellipse key={h} cx="92" cy={146 - 97 * h} rx="70" ry="31" strokeDasharray="3 3" opacity=".4" />)}
        {mesh.slice(1, -1).map(s => <path key={s} d={`M${point(s, 0)} L${point(s, 1)}`} opacity={s > .25 && s < .75 ? .14 : .35} />)}
        {[0, 1].map(h => <polyline key={h} points={samples.map(s => point(s, h)).join(" ")} strokeWidth={3.5 * wall} opacity={h ? .9 : .38} />)}
        <path d="M92 177 V80" stroke="var(--ink)" strokeDasharray="2 3" />
        {(open ? [0, 1] : [0]).map(s => <g key={s} strokeWidth="2.5" stroke={s ? "var(--ink)" : colour}>
          <path d={`M${point(s, 0)} L${point(s, 1)}`} strokeDasharray={s ? "4 4" : undefined} />
          <circle transform={`translate(${point(s, 1)})`} r="3.5" fill="white" />
        </g>)}
      </g>
      <path d="M34 208 H150 M34 254 H150" stroke="var(--muted)" />
      <path d="M92 208 V254" stroke="var(--muted)" strokeDasharray="2 3" />
      {[-1, -.5, 0, .5, 1].map(n => {
        const dx = (open ? n : 1) * 49 * stress / (open ? fullLoad.slitStress : fullLoad.closedStress);
        if (!dx) return null;
        const head = Math.sign(dx) * Math.min(5, Math.abs(dx) / 2);
        return <g key={n} transform={`translate(92 ${231 + n * 10})`}>
          <path d={`M0 0 H${dx} m${-head} -3 L${dx} 0 l${-head} 3`} fill="none" stroke="currentColor" strokeWidth="1.8" />
        </g>;
      })}
    </svg>
    <div>{stress.toFixed(3)} MPa</div>
  </div>;
}

export default function Tubes() {
  const ref = useRef<HTMLElement>(null);
  const { progress, playing, play, pause, seek } = usePlayback(ref, 5, { poster: 1 });
  const [wall, setWall] = useState(1);
  const torque = progress * 0.3;
  const tube = compare(wall, torque);
  return <figure ref={ref} data-animation="torsion-tubes" className={styles.demo}>
    <div className={styles.pair}>
      <Tube wall={wall} angle={tube.closedAngle} stress={tube.closedStress} />
      <Tube wall={wall} angle={tube.slitAngle} slip={tube.slip} stress={tube.slitStress} />
    </div>
    <div className={styles.reading}>Axial step at slit: <strong>{tube.slip.toFixed(3)} mm</strong></div>
    <div className={styles.controls}>
      <button type="button" onClick={playing ? pause : play}>{playing ? "Pause" : progress === 1 ? "Replay load" : "Apply load"}</button>
      <label>Torque · {torque.toFixed(3)} N m
        <input type="range" min="0" max="300" value={Math.round(progress * 300)} aria-label="Applied torque" aria-valuetext={`${torque.toFixed(3)} newton metres`} onChange={e => seek(e.target.valueAsNumber / 300)} />
      </label>
      <label>Wall · {wall.toFixed(1)} mm
        <input type="range" min="1" max="2" step="0.1" value={wall} aria-label="Wall thickness in millimetres" onChange={e => setWall(e.target.valueAsNumber)} />
      </label>
    </div>
    <p>The intact tube is about <strong>{Math.round(tube.ratio)} times</strong> as stiff.</p>
    <figcaption>One metre between rims, shortened in the drawing. Rotation is to scale. Axial warping is enlarged 32 times relative to the radius. The arrows sample tangential shear stress from the inner face (top) to the outer face (bottom), away from the slit. Each side has its own arrow scale; the numbers give the peak magnitudes. Playback increases the load slowly, with no inertia in the model.</figcaption>
  </figure>;
}
