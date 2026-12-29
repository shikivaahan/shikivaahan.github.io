"use client";

import { useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { fps, release, seconds } from "./model";
import styles from "./release.module.css";

const ticks = fps * seconds;
const signed = (x: number) => Math.abs(x) < 0.0005 ? "0.000" : x.toFixed(3).replace("-", "−");

export default function Release() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 2 * seconds, { poster: 0.65 / seconds });
  const [count, setCount] = useState(3);
  const [fine, setFine] = useState(true);
  const run = useMemo(() => release(count, fine ? 8 : 1), [count, fine]);
  const tick = Math.round(clock.progress * ticks);
  const { bobs, energy } = run.frames[tick];
  const scale = 260 / count;
  const top = Math.floor(run.lowestY * scale) - 35;
  let trail = "";
  for (let i = Math.max(0, tick - fps); i <= tick; i++) {
    const tip = run.frames[i].bobs[count - 1];
    trail += `${tip.x * scale},${tip.y * scale} `;
  }
  const time = `${(tick / fps).toFixed(2)} s`;
  return <figure ref={figure} className={styles.release} data-animation="pendulum-release">
    <div className={styles.row}>
      <div role="group" aria-label="Number of rods">Rods { [1, 2, 3, 4].map(n =>
        <button key={n} type="button" aria-pressed={count === n} onClick={() => { setCount(n); clock.seek(0); }}>{n}</button>) }
      </div>
      <button type="button" className={styles.play} onClick={clock.playing ? clock.pause : clock.play}>
        {clock.playing ? "Pause" : tick === ticks ? "Replay" : tick === 0 ? "Release" : "Play"}
      </button>
    </div>
    <svg viewBox={`-280 ${top} 560 ${285-top}`} role="img" aria-label={`${count} linked rods at ${time}. The last bob is ${bobs[count-1].x.toFixed(2)} metres along the horizontal axis and ${bobs[count-1].y.toFixed(2)} metres on the downward axis from the pivot.`}>
      <path d="M-260 0 A260 260 0 0 0 260 0 M0 0V260" stroke="var(--line)" fill="none" strokeDasharray="4 5" />
      <path d="M0 0H260" stroke="var(--muted)" strokeDasharray="6 5" />
      {bobs.map((_, i) => <circle key={i} cx={(i+1)*scale} cy="0" r="7" stroke="var(--muted)" fill="white" />)}
      <polyline points={trail} fill="none" stroke="var(--copper)" strokeWidth="2" />
      <polyline points={`0,0 ${bobs.map(b => `${b.x*scale},${b.y*scale}`).join(" ")}`} stroke="var(--ink)" strokeWidth="4" fill="none" />
      <path d="M-22 -14H22L0 8Z" fill="var(--ink)" />
      <circle r="4" fill="white" />
      {bobs.map((b, i) => <g key={i} transform={`translate(${b.x*scale} ${b.y*scale})`}>
        <circle r="14" fill={i === count-1 ? "var(--copper)" : "var(--blue)"} />
        <text textAnchor="middle" y="6" fill="white" fontSize="18">{i+1}</text>
      </g>)}
    </svg>
    <div className={styles.row}>
      <input type="range" min="0" max={ticks} value={tick} aria-label="Simulated time" aria-valuetext={time} onChange={e => clock.seek(e.target.valueAsNumber / ticks)} />
      <span>{time}</span>
    </div>
    <div className={styles.row}>
      <button type="button" onClick={() => clock.seek(0)}>Reset</button>
      <button type="button" onClick={() => clock.seek(0.1 / seconds)}>Inspect 0.10 s</button>
    </div>
    <table>
      <thead><tr><th>Rod</th><th>Rate (rad/s)</th><th>Momentum (kg m²/s)</th></tr></thead>
      <tbody>{bobs.map((b, i) => <tr key={i}><th scope="row">{i+1}</th><td>{signed(b.omega)}</td><td>{signed(b.p)}</td></tr>)}</tbody>
    </table>
    <div className={styles.row}>
      <div role="group" aria-label="Integration step">Step {[60, 480].map(rate => <button key={rate} type="button" aria-pressed={fine === (rate === 480)} onClick={() => { clock.pause(); setFine(rate === 480); }}>1/{rate} s</button>)}</div>
      <span>Energy change: {(energy - run.frames[0].energy).toExponential(2)} J</span>
    </div>
    <figcaption>The open circles mark the release. The copper line follows the last bob for one simulated second. Playback runs at half speed. Each rod is a metre long. The drawing rescales to fit the chain.</figcaption>
  </figure>;
}
