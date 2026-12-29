"use client";

import { useRef } from "react";
import { usePlayback } from "../usePlayback";
import { spin } from "./model";
import styles from "./turns.module.css";

const blue = "var(--blue)", rust = "#a24421";
const xAt = (degrees: number) => 24 + degrees / 2;
const yAt = (z: number) => 267 - 38 * z;
const fixed = (n: number) => (Math.abs(n) < .005 ? 0 : n).toFixed(2);

function trace(start: number, end: number, sign: number) {
  const points = [];
  for (let a = start; a <= end; a += 4) points.push(`${xAt(a)},${yAt(sign * spin(a).z)}`);
  return `M${points.join(" ")}`;
}

const continuous = trace(0, 720, 1);
// Separate subpaths: no intermediate orientations at a sign change.
const pinned = trace(0, 180, 1) + trace(180, 540, -1) + trace(540, 720, 1);

export default function TwoTurns() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 14, { poster: .5 });
  const angle = Math.round(720 * clock.progress);
  const { x, y, w, z, pinnedZ, chord, separation } = spin(angle);
  const summary = `${angle.toFixed(0)}° turned. Orientation ${separation.toFixed(0)}° from start. Quaternion w ${fixed(w)}, z ${fixed(z)}. Pinned z ${fixed(pinnedZ)}.`;

  return <figure ref={figure} data-animation="quaternion-two-turns" className={styles.turns}>
    <svg viewBox="-7 0 415 340" role="img" aria-label={summary}>
      <g textAnchor="middle">
        <text x="102" y="16">Marked sail</text>
        <text x="306" y="16">Quaternion (w, z)</text>
      </g>
      <g transform="translate(102 108)">
        <circle r="68" fill="none" stroke="currentColor" strokeDasharray="2 5" />
        <path d="M76 0h12" stroke="currentColor" strokeWidth="2" />
        <g transform={`matrix(${x} ${-y} ${y} ${x} 0 0)`}>
          <path d="M68 0L0 68 -68 0 0 -68Z" fill="white" stroke={blue} strokeWidth="1.5" />
          <path d="M0 0L0 -68 68 0ZM0 0L0 68 -68 0Z" fill={blue} opacity=".14" />
          <path d="M-68 0H68M0 -68V68" stroke={blue} />
          <path d="M0 0H68" stroke={blue} strokeWidth="3" />
          <circle r="5" fill="currentColor" />
          <circle cx="68" r="7" fill={blue} />
        </g>
      </g>
      <g transform="translate(306 108)">
        <circle r="68" fill="white" stroke="currentColor" />
        <path d="M-68 0H68M0 -68V68" stroke="var(--line)" />
        <text x="-77" y="5" textAnchor="end">−1</text>
        <text x="78" y="5">1</text>
        <path d={`M0 0L${68*w} ${-68*z}`} stroke={blue} strokeWidth="2" />
        <circle cx={68*w} cy={-68*z} r="5" fill={blue} />
        <rect x={68*Math.abs(w)-8} y={-68*pinnedZ-8} width="16" height="16" stroke={rust} strokeWidth="2" fill="none" />
      </g>
      <text x="102" y="203" textAnchor="middle">{separation.toFixed(0)}° from start</text>
      <text x="306" y="203" textAnchor="middle" fill={blue}>({fixed(w)}, {fixed(z)})</text>
      <path d="M24 229H384M24 267H384M24 305H384M114 229V305M204 229V305M294 229V305" stroke="var(--line)" />
      <text x="18" y="234" textAnchor="end">1</text><text x="18" y="310" textAnchor="end">−1</text>
      <path d={continuous} stroke={blue} strokeWidth="3" fill="none" />
      <path d={pinned} stroke={rust} strokeWidth="2" strokeDasharray="5 4" fill="none" />
      <path d={`M${xAt(angle)} 221v92`} stroke="currentColor" />
      <circle cx={xAt(angle)} cy={yAt(z)} r="4.5" fill={blue} />
      <rect x={xAt(angle)-7} y={yAt(pinnedZ)-7} width="14" height="14" stroke={rust} strokeWidth="2" fill="none" />
      {[0,180,360,540,720].map(a => <text key={a} textAnchor="middle" x={xAt(a)} y="333">{a}°</text>)}
    </svg>
    <div className={styles.row}>
      <span style={{color: blue}}>Continuous z: {fixed(z)}</span>
      <span style={{color: rust}}>Pinned z: {fixed(pinnedZ)}</span>
    </div>
    <div className={styles.player}>
      <button type="button" onClick={clock.playing ? clock.pause : clock.play}>{clock.playing ? "Pause" : angle === 720 ? "Replay" : "Play"}</button>
      <input type="range" min="0" max="720" value={Math.round(angle)} aria-label="Sail rotation" aria-valuetext={summary} onChange={e => clock.seek(e.target.valueAsNumber / 720)} />
      <span>{Math.round(angle)}°</span>
    </div>
    <div className={styles.row}>
      {[0, 179, 181, 360, 720].map(a => <button type="button" key={a} onClick={() => clock.seek(a/720)}>{a}°</button>)}
    </div>
    <figcaption>The tick marks the corner’s starting direction. On the right, the blue dot moves continuously. The open square chooses the sign that keeps w nonnegative. The graph tracks their heights against the angle turned. Distance of the blue quaternion from its start: <b>{fixed(chord)}</b> out of 2.</figcaption>
  </figure>;
}
