"use client";

import { useRef } from "react";
import { usePlayback } from "../usePlayback";
import { track } from "./lap";
import { Transport } from "./Plates";
import css from "./eclipse.module.css";

const directions = ["Start", "Left", "Down", "Right", "Up"];
const distances = [0, 1, 2.5, 4, 5.5];
const ticks = Array.from({ length: 41 }, (_, i) => <path key={i}
  d={`M${86 + i * 5.6} 31v${i % 10 === 0 ? 13 : i % 2 === 0 ? 8 : 4}`} />);

export default function Push() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 9);
  const distance = clock.progress * 6;
  const { left, down, work, rate } = track(distance);
  const x = 310 - 112 * left, y = 83 + 112 * down;
  const finished = distance === 6;
  const leg = distance === 0 ? 0 : distance < 2 ? 1 : distance < 3 ? 2 : distance < 5 ? 3 : 4;
  const action = finished ? "Back at the start" : ["Push to the left", "Moving with the push", "Moving across the push", "Moving against the push", "Moving across the push"][leg];
  const detail = finished ? "Two joules in. Two joules out." : leg === 0 ? "A steady force of one newton." : rate === 1 ? "One joule in for each metre left." : rate === -1 ? "One joule out for each metre right." : "No change in the horizontal distance.";
  const ink = rate < 0 ? "#a24421" : rate > 0 ? "var(--blue)" : "var(--muted)";
  const description = `${action}. ${left.toFixed(2)} metres left of the start. Work ${work.toFixed(2)} joules.`;

  return <figure ref={figure} className={`${css.plate} ${css.paper}`} data-animation="push-and-displacement">
    <div className={css.study}>
      <svg viewBox="0 0 354 226" role="img" aria-label={description}>
        <defs>
          <radialGradient id="puck-steel" fx=".3" fy=".25" r=".75">
            <stop stopColor="#fff" /><stop offset=".55" stopColor="#d2e1ef" /><stop offset=".8" stopColor="#9db0c3" /><stop offset=".82" stopColor="#f5fafe" /><stop offset="1" stopColor="#506883" />
          </radialGradient>
          <radialGradient id="puck-shade"><stop stopColor="#203952" stopOpacity=".5" /><stop offset="1" stopColor="#203952" stopOpacity="0" /></radialGradient>
        </defs>
        <g fill="var(--muted)" fontSize="14" textAnchor="middle">
          <text x="86" y="21">2 m</text><text x="198" y="21">1 m</text><text x="310" y="21">0</text>
        </g>
        <g stroke="#71859f"><path d="M86 31H310" />{ticks}</g>
        <path d={`M${x} 44H310V${y}H${x}Z`} fill={ink} fillOpacity=".06" />
        <path d={`M${x} 44H310`} stroke="var(--blue)" strokeWidth="4" />
        <path d={`M${x - 4} 50l4 -7 4 7Z`} fill="var(--blue)" />
        <path d={`M${x} 50V${y}`} stroke="var(--blue)" strokeDasharray="2 3" />
        <path d="M310 83H86V195H310Z" fill="none" stroke="#becbd8" strokeWidth="2" />
        <path d="M310 83H86" stroke="var(--blue)" strokeWidth="4" strokeDasharray={`${112 * Math.min(2, distance)} 230`} />
        <path d="M86 195H310" stroke="#a24421" strokeWidth="4" strokeDasharray={`${112 * Math.max(0, Math.min(2, distance - 3))} 230`} />
        <path d="M86 83V195" stroke="var(--muted)" strokeWidth="3" strokeDasharray={`${112 * down + (distance > 5 ? 112 * (distance - 5) : 0)} 120`} />
        <path d="M310 195V83" stroke="var(--muted)" strokeWidth="3" strokeDasharray={`${112 * Math.max(0, distance - 5)} 120`} />
        <path d="M202 78l-7 5 7 5M81 135l5 7 5-7M194 190l7 5-7 5M305 143l5-7 5 7" fill="none" stroke="var(--ink)" strokeWidth="1.8" />
        <circle cx="310" cy="83" r="4" fill="white" stroke="var(--ink)" />
        <g transform={`translate(${x} ${y})`}>
          <ellipse cx="2" cy="6" rx="21" ry="20" fill="url(#puck-shade)" />
          <circle cy="3" r="13" fill="#263957" />
          <circle r="13" fill="url(#puck-steel)" stroke="#334c6c" />
          <path d="M0 -2H-50V-7L-64 0 -50 7V2H0Z" stroke="white" strokeWidth="3" paintOrder="stroke" fill="#8b3477" />
          <circle r="3.5" fill="#8b3477" />
          <text x="-40" y="-11" textAnchor="middle" fill="#802865" fontWeight="600" fontSize="14" paintOrder="stroke" stroke="white" strokeWidth="4">1 N</text>
        </g>
      </svg>
      <div className={css.pushResult}>
        <span>{action}</span>
        <strong style={{ color: ink }}>{work.toFixed(2)} J</strong>
        <span>{detail}</span>
      </div>
    </div>
    <Transport clock={clock} name="puck circuit" label="Distance round the rectangle" description={description}
      max={6} step={0.01} value={`${distance.toFixed(2)} m`} />
    <div className={css.steps} role="group" aria-label="Inspect a direction">
      {directions.map((direction, i) => <button key={direction} type="button" aria-pressed={!finished && i === leg}
        onClick={() => clock.seek(distances[i] / 6)}>{direction}</button>)}
    </div>
    <figcaption>The ruler measures how far left the puck is from the start. The distance beside Play counts the entire trip. Only the purple force is in the work total.</figcaption>
  </figure>;
}
