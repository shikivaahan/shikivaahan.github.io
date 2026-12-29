"use client";

import { useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { budget, required, vertical } from "./impulse";
import css from "./steer.module.css";

const windows = [
  { au: 1, hours: 2, name: "Earth · 2 hours" },
  { au: 9.5, hours: 2, name: "Saturn · 2 hours" },
  { au: 9.5, hours: 168, name: "Saturn · 1 week" },
  { au: 9.5, hours: 336, name: "Saturn · 2 weeks" },
];
const scale = 200, start = 92, target = start + scale * required;
const origin = (start + target) / 2, base = 48 + scale * vertical;
const blue = "var(--blue)", rust = "#a24421";

export default function Steer() {
  const ref = useRef<HTMLElement>(null);
  const clock = usePlayback(ref, 9, { poster: 1 });
  const [trial, choose] = useState(2);
  const [percent, setPercent] = useState(50);
  const { au, hours } = windows[trial];
  const ramp = percent / 100;
  const { peak, delivered, ceiling, available } = budget(au, hours, ramp, clock.progress);
  const tip = start + scale * delivered;
  const cursor = 20 + 320 * clock.progress;
  const time = `${(hours * clock.progress).toFixed(hours === 2 ? 2 : 1)} h`;
  const ratio = available / required;

  return <figure className={css.figure} ref={ref} data-animation="saturn-impulse">
    <div className={css.windows} role="group" aria-label="Distance and deadline">
      {windows.map(({ name }, i) => <button type="button" key={name} aria-pressed={i === trial}
        onClick={() => choose(i)}>{name}</button>)}
    </div>
    <div className={css.pair}>
      <svg viewBox="0 0 360 270" role="img" aria-label={`Momentum diagram. The torque budget has covered ${(100 * delivered / required).toFixed(1)}% of the gap between the tips.`}>
        <text x={start} y="21" textAnchor="middle">Start</text>
        <text x={target} y="21" textAnchor="middle" fill={rust}>Target</text>
        <path d={`M${start} 48 L${origin} ${base} L${target} 48 Z`} stroke="currentColor" fill="none" strokeDasharray="5 4" />
        <path d={`M${origin - 26} ${base - 96.6} a100 100 0 0 1 52 0`} stroke="currentColor" fill="none" />
        <text x={origin} y={base - 68} textAnchor="middle">30°</text>
        <path d={`M${origin} ${base} L${start} 48`} stroke="currentColor" strokeWidth="2" />
        <path d={`M${origin} ${base} L${target} 48`} stroke={rust} strokeWidth="2" strokeDasharray="5 4" />
        <circle cx={origin} cy={base} r="4" />
        <circle cx={start} cy="48" r="4" />
        <path d={`M${start} 48 H${tip}`} stroke={blue} strokeWidth="5" />
        <circle cx={target} cy="48" r="9" fill="none" stroke={rust} strokeWidth="2" />
        <circle cx={tip} cy="48" r="6" fill={blue} />
        <text x="220" y="139" fill={blue}>So far</text>
        <text x="220" y="163" fill={blue}>{delivered.toFixed(4)} N m s</text>
      </svg>
      <div>
        <label>Each ramp <strong>{percent}% of the time</strong>
          <input type="range" min="0" max="50" value={percent} aria-valuetext={`${percent} percent per ramp`}
            onChange={e => setPercent(e.target.valueAsNumber)} />
        </label>
        <svg viewBox="0 0 360 146" role="img" aria-label={`Torque over time. Peak ${(peak * 1e6).toFixed(2)} micronewton metres.`}>
          <text x="20" y="20">Peak {(peak * 1e6).toFixed(2)} µN m</text>
          <path d="M20 119 V36 H340 V119 Z" fill="none" stroke="currentColor" strokeDasharray="3 4" />
          <defs><clipPath id="saturn-elapsed"><rect x="20" y="36" width={cursor - 20} height="83" /></clipPath></defs>
          <path d={`M20 119 L${20 + 320 * ramp} 36 H${340 - 320 * ramp} L340 119 Z`} fill={blue} fillOpacity=".24" clipPath="url(#saturn-elapsed)" />
          <path d={`M20 119 L${20 + 320 * ramp} 36 H${340 - 320 * ramp} L340 119`} stroke={blue} strokeWidth="3" fill="none" />
          <path d={`M${cursor} 30 V119`} stroke="currentColor" strokeWidth="2" />
          <text x="20" y="141">0 h</text><text x="340" y="141" textAnchor="end">{hours} h</text>
        </svg>
      </div>
    </div>
    <div className={css.playback}>
      <button type="button" onClick={clock.playing ? clock.pause : clock.play}>
        {clock.playing ? "Pause" : clock.progress === 1 ? "Replay" : "Play"}
      </button>
      <input type="range" aria-label="Elapsed time" aria-valuetext={time} min="0" max="1000"
        value={Math.round(clock.progress * 1000)} onChange={e => clock.seek(e.target.valueAsNumber / 1000)} />
      <span>{time}</span>
    </div>
    <div className={css.result}>
      <strong>{(ratio * 100).toFixed(1)}% of the required impulse by the deadline.</strong>{" "}
      {ceiling < required ? "Even full torque falls short." : ratio < 1 ? "Shorten the ramps to close the gap." : "Enough area. The torque still has to point the right way."}
    </div>
    <figcaption>The blue dot spends the shaded area entirely along the gap between the two momentum tips. It keeps going past the target if there’s a surplus. The torque plot rescales to the local peak and the chosen deadline.</figcaption>
  </figure>;
}
