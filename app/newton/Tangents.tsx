"use client";

import { useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { ordinate, trace } from "./iteration";

const rust = "#a24421";
const X = (x: number) => 282 + 126 * x;
const axis = 182;
const root = -1.76929235423863;

function experiment(label: string, start: number, minimise = false) {
  const scale = minimise ? 23 : 48;
  const Y = (y: number) => axis - scale * y;
  const curve = Array.from({ length: 501 }, (_, u) =>
    `${u},${Y(ordinate((u - X(0)) / 126, minimise)).toFixed(2)}`).join(" ");
  const points = trace(start, minimise).map(p => ({ ...p, u: X(p.x), v: Y(p.y) }));
  return { label, points, curve, minimise, Y };
}

const cases = [
  experiment("Root from 0", 0),
  experiment("Root from 0.1", 0.1),
  experiment("Root from −2", -2),
  experiment("Least squares from 0", 0, true),
];

function show(x: number) {
  if (Number.isInteger(x)) return String(x);
  return (Math.abs(x) < 0.00001 ? x.toExponential(2) : x.toFixed(6)).replaceAll("-", "−");
}

export default function Tangents() {
  const [choice, setChoice] = useState(0);
  const { label, points, curve, minimise, Y } = cases[choice];
  const figure = useRef<HTMLElement>(null);
  const { progress, seek, playing, pause, play } = usePlayback(figure, 12);
  const count = points.length - 1;
  const position = progress * count;
  const index = Math.min(Math.floor(position), count - 1);
  const a = points[index], b = points[index + 1];
  const phase = position - index;
  const along = Math.min(1, phase / 0.58);
  const back = Math.max(0, (phase - 0.65) / 0.35);
  const u = a.u + along * (b.u - a.u);
  const v = a.v + along * (axis - a.v) + back * (b.v - axis);
  const current = points[Math.floor(position)];
  const equation = minimise ? "φ′ = f f′" : "f";

  return (
    <figure ref={figure} data-animation="newton-tangents">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <select aria-label="Newton experiment" value={choice} onChange={e => {
          setChoice(Number(e.target.value));
          seek(0);
        }}>
          {cases.map(({ label }, i) => <option key={label} value={i}>{label}</option>)}
        </select>
        <strong className="text-[var(--blue)]">Curve: {equation}</strong>
      </div>
      <svg className="block w-full overflow-hidden" viewBox="0 0 500 302" role="img"
        aria-label={`${label}. Tangent to ${equation} at x = ${show(a.x)} meets the axis at ${show(b.x)}. The cubic root is near −1.769.`}>
        <path d={`M0 ${axis}H500 M282 0V302`} stroke="var(--muted)" />
        <g fill="currentColor" fontSize="19" textAnchor="middle">
          {[-2, -1, 0, 1].map(x => <g key={x}>
            <path d={`M${X(x)} ${axis}v6`} stroke="currentColor" />
            <text x={X(x) + (x === 0 ? -12 : 0)} y={axis + 26}>{show(x)}</text>
          </g>)}
          <text x="489" y={axis - 10} fontStyle="italic">x</text>
          {(minimise ? [-4, 4] : [-2, 3]).map(y => <g key={y}>
            <path d={`M277 ${Y(y)}h10`} stroke="currentColor" />
            <text x="302" y={Y(y) + 6}>{show(y)}</text>
          </g>)}
        </g>
        <polyline points={curve} fill="none" stroke="var(--blue)" strokeWidth="3.5" />
        <circle cx={X(root)} cy={axis} r="6" fill="var(--wash)" stroke="var(--blue)" strokeWidth="3" />
        <path d={`M${X(root) + 4} ${axis + 9}l35 56`} stroke="var(--blue)" />
        <text x="87" y="269" fontSize="19" fill="var(--blue)">f = 0</text>
        <g stroke={rust} fill="none">
          {index > 0 && <path d={`M${points[index - 1].u} ${points[index - 1].v}L${a.u} ${axis}V${a.v}`}
            strokeWidth="2" opacity="0.4" />}
          <path d={`M${a.u} ${a.v}L${b.u} ${axis}`} strokeWidth="2" strokeDasharray="5 4" />
          <path d={`M${a.u} ${a.v}L${u} ${a.v + along * (axis - a.v)}`} strokeWidth="4" />
          <path d={`M${b.u} ${axis}v${back * (b.v - axis)}`} strokeWidth="3" strokeDasharray="4 4" />
          <circle cx={b.u} cy={axis} r="5" strokeWidth="2" />
        </g>
        <circle cx={u} cy={v} fill={rust} r="7" stroke="var(--wash)" strokeWidth="2" />
      </svg>
      <div className="flex flex-wrap justify-between gap-x-3" aria-live="polite">
        <strong>Step {index + 1}: {show(a.x)} → {show(b.x)}</strong>
        <span>Last evaluation: f = {show(current.f)}</span>
      </div>
      <div className="mt-2 flex items-center gap-4">
        <button type="button" className="min-w-16 font-medium text-[var(--blue)] underline underline-offset-4"
          onClick={playing ? pause : play}>{playing ? "Pause" : progress === 1 ? "Replay" : "Play"}</button>
        <input type="range" aria-label="Newton steps completed" min="0" max={count} step="0.01"
          value={position} onChange={e => seek(e.target.valueAsNumber / count)} />
        <button type="button" className="whitespace-nowrap text-[var(--blue)] underline underline-offset-4 disabled:opacity-50"
          disabled={progress === 1} onClick={() => seek((index + 1) / count)}>Next step</button>
      </div>
      <figcaption>
        Follow the rust dot along the tangent to the axis, then vertically to the blue curve for the next evaluation.
        The faint line keeps the previous step. {minimise
          ? "Here the blue curve is the derivative of half the squared residual. Compare its zero with the reported value of f."
          : "The blue ring marks the actual zero of the cubic. Try a different starting point in the menu."}
      </figcaption>
    </figure>
  );
}
