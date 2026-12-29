"use client";

import { useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { flight, optimum, periodMinutes } from "./freeFlight";
import styles from "./coast.module.css";

const x = (t: number) => 42 + 155*t;
const y = (metres: number) => 151 - .19*metres;
const signed = (value: number) => {
  const n = Math.round(value);
  return (n < 0 ? '−' : n ? '+' : '') + Math.abs(n) + ' m';
};

function track(tilt: number) {
  const run = flight(tilt);
  const dots = Array.from({ length: 513 }, (_, i) => run.at(i / 256));
  const trace = (field: 'height' | 'size') => dots.map((p, i) =>
    `${x(i / 256).toFixed(2)},${y(p[field]).toFixed(2)}`).join(' ');
  return { ...run, height: trace('height'), size: trace('size') };
}

export default function Coast() {
  const [square, setSquare] = useState(false);
  const model = useMemo(() => track(square ? 0 : optimum), [square]);
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 18);
  // A two-second editorial hold at furling separates the two solutions.
  const seconds = 18 * clock.progress;
  const t = seconds < 8 ? seconds / 8 : seconds < 10 ? 1 : 1 + (seconds - 10) / 8;
  const ship = model.at(t);
  const phase = t === 1 ? 'Sail furled' : t > 1 ? 'Coasting' : ship.lit ? 'In sunlight' : 'In shadow';
  const end = model.cutoff;
  return <figure className={styles.flight} data-animation="coast" ref={figure}>
    <div className={styles.head}>
      <strong>{phase} · {ship.minutes.toFixed(1)} min</strong>
      <button type="button" onClick={clock.playing ? clock.pause : clock.play}>
        {clock.playing ? 'Pause' : t === 0 || t === 2 ? 'Fly both laps' : 'Continue'}
      </button>
    </div>
    <div className={styles.legend}>
      <span>Altitude <b>{signed(ship.height)}</b></span>
      <span>Orbit size <b>{signed(ship.size)}</b></span>
    </div>
    <svg viewBox="0 0 362 287" className={styles.chart} role="img" aria-label={`Change from the initial circle. ${phase}: altitude ${signed(ship.height)}, semi-major axis ${signed(ship.size)}. The vertical divider is the moment of furling.`}>
      <defs>
        <clipPath id="flown"><rect x="39" width={x(t) - 39} height="287" /></clipPath>
        <linearGradient id="height-sign" gradientUnits="userSpaceOnUse" x1="0" y1="28" x2="0" y2="274">
          <stop offset=".5" stopColor="#2356be" /><stop offset=".5" stopColor="#a24421" />
        </linearGradient>
      </defs>
      <rect x="42" y="151" width="310" height="114" fill="#f9efe6" />
      <path d="M197 26V265" stroke="var(--muted)" strokeDasharray="2 4" />
      <g fontSize="13" fill="var(--ink)" textAnchor="middle">
        <text x="119" y="15">Mirror open</text><text x="274" y="15">Gravity alone</text>
        <text x="42" y="282">0</text><text x="197" y="282">{periodMinutes.toFixed(1)} min</text>
        <text x="352" y="282" textAnchor="end">{model.at(2).minutes.toFixed(1)} min</text>
      </g>
      {[-500, -250, 0, 250, 500].map(v => <g key={v}>
        <text fontSize="12" x="36" textAnchor="end" y={y(v)+4} fill="var(--muted)">{v > 0 ? '+' : ''}{v}</text>
        <path d={`M42 ${y(v)}H352`} stroke={v ? '#cbd4e0' : '#6b778a'} />
      </g>)}
      <g clipPath="url(#flown)" fill="none">
        <polygon points={`42,151 ${model.height} 352,151`} fill="url(#height-sign)" fillOpacity=".13" />
        <polyline points={model.size} stroke="var(--ink)" strokeWidth="1.7" strokeDasharray="5 4" />
        <polyline points={model.height} stroke="url(#height-sign)" strokeWidth="2.7" />
      </g>
      <path d={`M${x(t)} ${y(ship.size)}V${y(ship.height)}`} stroke="var(--ink)" />
      <rect x={x(t)-3} y={y(ship.size)-3} width="6" height="6" fill="var(--ink)" />
      <circle cx={x(t)} cy={y(ship.height)} r="5" fill={ship.height < 0 ? '#a24421' : 'var(--blue)'} stroke="white" strokeWidth="1.5" />
    </svg>
    <label className={styles.timeline}>
      <input aria-label="Time along the two flights" type="range" min="0" max="512" value={Math.round(256*t)}
        aria-valuetext={`${ship.minutes.toFixed(1)} minutes, ${phase}`} onChange={e => {
          const u = +e.target.value / 256;
          clock.seek((8*u + (u > 1 ? 2 : 0)) / 18);
        }} />
    </label>
    <div className={styles.choices}>
      <button type="button" onClick={() => clock.seek(.5)}>Stop at furling</button>
      <button type="button" onClick={() => clock.seek(1)}>End</button>
      <label><input type="checkbox" checked={square} onChange={e => { setSquare(e.target.checked); clock.pause(); }} /> Face the Sun squarely</label>
    </div>
    <div className={styles.result}>
      {t < 1 ? 'The dashed line follows energy. Where will it settle when the mirror closes?' :
        `After furling, the size stays at ${signed(end.size)}. The spacecraft still travels between ${signed(end.size - end.spread)} and ${signed(end.size + end.spread)}.`}
    </div>
    <figcaption>Metres relative to the starting circle. Solid: height. Dashed: change in semi-major axis. A fixed Sun, parallel light, point gravity and a sharp cylindrical shadow. The mirror starts at {square ? '0°' : '35.26°'}; it closes without a kick. The animation holds briefly at that instant.</figcaption>
  </figure>;
}
