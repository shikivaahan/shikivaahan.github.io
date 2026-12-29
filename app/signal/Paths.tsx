"use client";

import { useId, useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { release, walk } from "./transport";
import Playback from "./Playback";
import styles from "./Walk.module.css";

const x = (metres: number) => 180 + 40 * metres;
const y = (tick: number) => 8 + 24 * tick;
const law = Array.from({ length: 9 }, (_, tick) => walk(.5, false, tick));
const modes = ["One packet", "64 packets", "All routes"];
const branches = law.slice(0, -1).map(({ points }, i) => (
  <g key={i} stroke="var(--blue)">
    {points.map(point => [-1, 0, 1].map(move => {
      const probability = point.mass * (move === 0 ? .5 : .25);
      return <path key={`${point.x}:${move}`} d={`M${x(point.x)} ${y(i)}l${move * 20} 24`}
        strokeWidth={.8 + 10 * Math.sqrt(probability)} opacity={.18 + Math.sqrt(probability)} />;
    }))}
  </g>
));

export default function Paths() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 10, { poster: 1 });
  const clip = useId();
  const [seed, setSeed] = useState(73519);
  const [mode, setMode] = useState(0);
  const paths = useMemo(() => release(seed), [seed]);
  const time = clock.progress * 8;
  const tick = Math.floor(time);
  const { points, reach } = law[tick];
  const { positions, coins } = paths[0];
  const target = mode === 2 ? reach : positions[tick];
  const hits = paths.filter(path => path.positions[tick] === target).length;
  const total = 4 ** tick;
  const count = Math.round(points[tick - 2 * target].mass * total);
  const selected = mode === 0 ? paths.slice(0, 1) : paths;
  const last = Math.min(7, tick);
  const toss = Math.ceil(time);
  const move = coins[toss - 1];
  const at = (p: number[]) => p[last] + (p[last + 1] - p[last]) * (time - last);
  const showSample = mode === 1;
  const ceiling = Math.max(points[tick].mass, showSample ? .5 : 0);
  const height = (p: number) => 72 * p / ceiling;
  const counts = new Array(points.length).fill(0);
  if (showSample) for (const path of paths) counts[tick - 2 * path.positions[tick]]++;
  const top = Math.max(72, ...counts.map(c => height(c / paths.length)));
  return <figure ref={figure} className={styles.walk} data-animation="signal-paths">
    <div className={styles.ruler}>
      <div role="group" aria-label="Paths to show" className={styles.modes}>
        {modes.map((label, i) => <button key={label} type="button" aria-pressed={mode === i} onClick={() => setMode(i)}>{label}</button>)}
      </div>
      {mode !== 2 && <button type="button" className={styles.link} onClick={() => {
        setSeed(s => (s + 0x9e3779b9) >>> 0 || 1);
        clock.seek(clock.progress);
      }}>New tosses</button>}
    </div>
    <div className={styles.ruler}>
      <strong>{mode === 2 ? "Always right" : toss === 0 ? "Before the first toss" : `Toss ${toss}: ${move} · ${move === "HH" ? "right" : move === "TT" ? "left" : "stay"}`}</strong>
      <span className={styles.trip}>Detector at +4 m</span>
    </div>
    <div className={styles.map}>
      <svg className={styles.paths} viewBox="0 0 360 208" preserveAspectRatio="none" role="img" aria-label={`${modes[mode]}. Time downwards. At tick ${tick} the furthest possible position is ${reach} metres. The marked path is at ${target} metres at that tick.`}>
        <defs><clipPath id={clip}><rect width="360" height={y(time)} /></clipPath></defs>
        <path d="M340 0H360V208H340Z" fill="var(--hot)" opacity=".12" />
        <path d="M340 0V208" stroke="var(--hot)" />
        <path d="M180 8L20 200H340Z" fill="var(--blue)" opacity=".055" />
        <path d="M20 200L180 8L340 200" stroke="var(--muted)" strokeDasharray="4 4" fill="none" />
        <path d="M180 8V200" stroke="var(--line)" />
        {law.map(({ points }, i) => <path key={i} d={points.map(p => `M${x(p.x)} ${y(i)}h.01`).join("")} stroke="var(--muted)" strokeWidth="3" strokeLinecap="round" opacity=".45" />)}
        <path d={`M0 ${y(time)}H360`} stroke="var(--muted)" opacity=".55" />
        <g clipPath={`url(#${clip})`} fill="none" strokeLinejoin="round">
          {mode === 2 ? branches : selected.map(({ positions }, i) => <path key={i} d={positions.map((p, j) => `${j ? "L" : "M"}${x(p)} ${y(j)}`).join("")} stroke="var(--blue)" opacity={showSample ? .13 : 1} strokeWidth={showSample ? 2 : 3} />)}
          {mode === 2 ? <path d="M180 8L340 200" stroke="var(--hot)" strokeWidth="3" /> : showSample && <path d={positions.map((p, j) => `${j ? "L" : "M"}${x(p)} ${y(j)}`).join("")} stroke="var(--ink)" strokeWidth="2" />}
        </g>
        {showSample && <path d={selected.map(p => `M${x(at(p.positions))} ${y(time)}h.01`).join("")} stroke="var(--blue)" strokeWidth="8" strokeLinecap="round" />}
        <path d={`M${x(mode === 2 ? time / 2 : at(positions))} ${y(time)}h.01`} stroke={mode === 2 ? "var(--hot)" : "var(--ink)"} strokeLinecap="round" strokeWidth="13" />
      </svg>
      <div className={styles.axis}>{[-4, -2, 0, 2, 4].map(value => <span key={value} style={{ left: `${x(value) / 3.6}%` }}>{value}</span>)}</div>
      <svg className={styles.histogram} viewBox={`0 0 360 ${top + 4}`} preserveAspectRatio="none" role="img" aria-label={`Distribution at tick ${tick}. Largest exact site probability ${(100 * points[tick].mass).toFixed(1)} per cent.`}>
        <path d={`M0 ${top}H360`} stroke="var(--muted)" />
        {points.map((p, i) => <g key={p.x}>
          <rect x={x(p.x) - 7} width="14" y={top - height(p.mass)} height={height(p.mass)} fill="var(--blue)" opacity=".7" />
          {showSample && <path d={`M${x(p.x)-7} ${top - height(counts[i]/64)}h14`} stroke="var(--ink)" strokeWidth="3" />}
          {p.x === target && <path d={`M${x(p.x)} ${top}v${-top}`} stroke={mode === 2 ? "var(--hot)" : "var(--ink)"} strokeDasharray="3 3" strokeWidth="2" />}
        </g>)}
      </svg>
    </div>
    <div className={styles.ruler}>
      <span>Tick {tick} · <strong>{target} m</strong>{showSample && ` · ${hits} of 64 packets`}</span>
      <strong className={styles.blue}>{count.toLocaleString("en-US")} of {total.toLocaleString("en-US")} toss sequences</strong>
    </div>
    <Playback clock={clock} label="Packet time" value={`${clock.progress.toFixed(2)} s`} steps={8} />
    <figcaption>Time runs down the page. The dashed edges bound every route. Blue bars show the exact probabilities at the last completed tick, rescaled to fit. In the sample of 64, black marks show the observed fractions and the dark path follows the first packet. In All routes, thicker branches carry more probability and the rust line follows eight right turns. Motion between ticks connects the stops.</figcaption>
  </figure>;
}
