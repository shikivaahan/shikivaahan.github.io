"use client";

import { useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { lunar, position, regime } from "./motion";
import css from "./loops.module.css";

const example = { radius: .25, turns: 8 };
const blue = "var(--blue)", rust = "var(--rust)";

function CloseUp({ x, y, sunX, sunY, label }: {
  x: number; y: number; sunX: number; sunY: number; label: string;
}) {
  return <div>
    <svg viewBox="-64 -64 128 128" aria-hidden="true">
      <circle r="46" fill="none" stroke={blue} strokeWidth="1.6" />
      <path d={`M0 0L${56 * sunX} ${-56 * sunY}`} stroke={rust} strokeDasharray="3 3" />
      <circle cx={56 * sunX} cy={-56 * sunY} r="4" fill={rust} />
      <path d={`M0 0L${46 * x} ${-46 * y}`} stroke="currentColor" />
      <circle r="5" />
      <circle cx={46 * x} cy={-46 * y} r="5" fill={blue} />
    </svg>
    {label}
  </div>;
}

export default function Loops() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 32);
  const [{ radius, turns }, setOrbit] = useState(example);
  const trace = useMemo(() => {
    const samples = Math.ceil(turns * 100);
    let path = "";
    for (let i = 0; i <= samples; i++) {
      const p = position(i / samples, radius, turns);
      path += `${i ? "L" : "M"}${(150 * p.x).toFixed(2)} ${(-150 * p.y).toFixed(2)}`;
    }
    return path;
  }, [radius, turns]);
  const p = position(clock.progress, radius, turns);
  const result = regime(radius, turns);
  const minimum = 1 - radius * turns;
  const set = (orbit: typeof example) => {
    setOrbit(orbit);
    clock.seek(0);
  };
  const speed = (v: number) => Math.abs(v) < 1e-12 ? "0" : Math.abs(v) < .001 ? v.toExponential(2) : v.toFixed(3);
  const radiusLabel = result === "Cusp" ? `1/${turns} of the large radius` : `${(100 * radius).toFixed(2)}%`;
  const scale = 44 / (1 + radius * turns);

  return <figure ref={figure} data-animation="moon-loops" className={css.sheet}>
    <div className={css.presets}>
      <button onClick={() => set(example)}>Seven loops</button>
      <button onClick={() => set({ turns, radius: 1 / turns })}>Match speeds</button>
      <button onClick={() => set(lunar)}>Earth–Moon</button>
    </div>
    <div className={css.frames}>
      <div>
        <svg viewBox="-204 -204 408 408" role="img" aria-label={`Sun-centred path over one year. ${result}. Planet goes anticlockwise on the dashed circle.`}>
          <circle r="150" stroke="currentColor" strokeDasharray="4 5" opacity=".48" fill="none" />
          <path d={trace} stroke={blue} strokeWidth="2.4" fill="none" strokeLinejoin="round" />
          <path d={`M0 0L${150 * p.px} ${-150 * p.py}`} stroke={rust} strokeDasharray="4 4" />
          <path d={`M${150 * p.px} ${-150 * p.py}L${150 * p.x} ${-150 * p.y}`} stroke="currentColor" strokeWidth="2" />
          <circle r="9" fill={rust} />
          <circle cx={150 * p.px} cy={-150 * p.py} r="8" />
          <circle cx={150 * p.x} cy={-150 * p.y} r="5" fill={blue} stroke="var(--wash)" strokeWidth="1.5" />
        </svg>
        <b>Sun at rest · {result.toLowerCase()}</b>
      </div>
      <div>
        <b>Planet at rest</b>
        <div className={css.pair}>
          <CloseUp x={p.dx} y={p.dy} sunX={-p.px} sunY={-p.py} label="Fixed axes" />
          <CloseUp x={p.radial} y={p.transverse} sunX={-1} sunY={0} label="Turning axes" />
        </div>
        <div className={css.gauge}>
          <b>Along the planet’s heading</b>
          <div className={css.track}>
            <span style={{ left: `${50 + scale * minimum}%` }} />
            <i style={{ left: `${50 + scale * p.forward}%` }} />
          </div>
          <div className={css.row}><span>Backwards</span><span>Forwards</span></div>
          <div className={css.row}>Moon now <b>{speed(p.forward)}</b></div>
          <div className={css.row}>At inner pass <b>{speed(minimum)}</b></div>
          <small>Planet speed = 1</small>
        </div>
      </div>
    </div>
    <div className={css.time}>
      <button className={css.play} onClick={clock.playing ? clock.pause : clock.play}>
        {clock.playing ? "Pause" : clock.progress === 1 ? "Replay" : "Play"}
      </button>
      <input type="range" aria-label="Time in planet years" min={0} max={1} step={.0001}
        value={clock.progress} onChange={e => clock.seek(e.target.valueAsNumber)} />
      <button onClick={() => clock.seek(0)}>Inner pass</button>
    </div>
    <div className={css.row}>
      <span>Year elapsed: {(100 * clock.progress).toFixed(1)}%</span>
      <button onClick={() => clock.seek(.25)}>Quarter year</button>
    </div>
    <div className={css.controls}>
      <label>Small radius <b>{radiusLabel}</b>
        <input type="range" min={.1} max={30} step={.01} value={radius * 100}
          aria-valuetext={radiusLabel}
          onChange={e => setOrbit({ radius: e.target.valueAsNumber / 100, turns })} />
      </label>
      <label>Turns per year <b>{turns.toFixed(2)}</b>
        <input type="range" min={5} max={16} step={.01} value={turns}
          onChange={e => setOrbit({ turns: e.target.valueAsNumber, radius })} />
      </label>
    </div>
    <figcaption>One year in 32 seconds. The blue moon circles the black planet. The brown dot marks the Sun, or its direction in the two close-ups, which always fit the small circle to the same width. The gauge shows the moon’s forward velocity in blue and its minimum as a black tick. Zero is in the middle. Body sizes are symbolic.</figcaption>
  </figure>;
}
