"use client";

import { useState } from "react";
import { chord } from "./slice";

const examples = [
  { name: "Alternating signs", values: [1, -1, -1, 1, 0] },
  { name: "Plane rising to the right", values: [-1, 1, -1, 1, 0] },
  { name: "One high corner", values: [0, 1, 0, 0, 0] },
] as const;

function show(x: number) {
  return String(Number(x.toFixed(3))).replace("-", "−");
}

export default function Section() {
  const [choice, setChoice] = useState(0);
  const [v, setV] = useState(0.6);
  const { values } = examples[choice];
  const { left, right, slope, frozen } = chord(values, v, 0.5);
  const mid = (left + right) / 2;
  const height = (value: number) => 108 - 144 * value;
  const y = 108 - 72 * v;
  return (
    <figure>
      <label className="flex items-center flex-wrap gap-2">Base values
        <select value={choice} onChange={e => setChoice(Number(e.target.value))}>
          {examples.map(({ name }, i) => <option key={name} value={i}>{name}</option>)}
        </select>
      </label>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] my-3">
        <svg className="mx-auto w-full max-w-[19rem]" viewBox="0 0 256 220" role="img" aria-label={`Horizontal slice viewed from above. Corner values from top left in reading order: ${values.slice(0, 4).map(x => x / 2).join(", ")}.`}>
          <g fill="currentColor" fontSize="13" textAnchor="middle">
            <text x="128" y="17">Slice at half height</text>
            <path d="M56 36H200V180H56Z" stroke="currentColor" fill="none" />
            <path d="M56 108H200 M128 36V180" stroke="var(--muted)" strokeDasharray="2 4" />
            {values.slice(0, 4).map((value, i) => (
              <text key={i} x={i % 2 ? 225 : 31} y={i < 2 ? 41 : 185}>{show(value / 2)}</text>
            ))}
            <path d={`M56 ${y}H200`} stroke="var(--blue)" strokeWidth="3" />
            {[56, 200].map(x => <circle key={x} cx={x} cy={y} r="4" fill="var(--blue)" />)}
            <text x="128" y="207">Cut at y = {show(v / 2)}</text>
          </g>
        </svg>
        <svg className="mx-auto w-full max-w-[19rem]" viewBox="0 0 256 220" role="img" aria-label={`From left to right the value changes from ${show(left)} to ${show(right)} over a distance of one.`}>
          <g fill="currentColor" fontSize="13" textAnchor="middle">
            <text x="128" y="17">Value along the cut</text>
            <path d="M56 36V180 M200 36V180 M56 108H200" stroke="var(--muted)" strokeDasharray="2 4" />
            <path d={`M56 ${height(left)}L200 ${height(right)}`} stroke="var(--blue)" strokeWidth="3" />
            <path d={`M56 ${height(mid - frozen / 2)}L200 ${height(mid + frozen / 2)}`} stroke="currentColor" strokeDasharray="6 4" strokeWidth="2" />
            <circle cx="56" cy={height(left)} r="4" fill="var(--blue)" />
            <circle cx="200" cy={height(right)} r="4" fill="var(--blue)" />
            <text x="30" y={height(left) + 4}>{show(left)}</text>
            <text x="226" y={height(right) + 4}>{show(right)}</text>
            <text x="56" y="207">x = −½</text><text x="200" y="207">x = ½</text>
          </g>
        </svg>
      </div>
      <label className="flex items-center gap-4">Move the cut
        <input className="min-w-0 flex-1" type="range" min="-1" max="1" step="0.1" value={v}
          aria-valuetext={`y = ${show(v / 2)}`} onChange={e => setV(e.target.valueAsNumber)} />
      </label>
      <div className="flex flex-wrap gap-x-6 tabular-nums" aria-live="polite">
        <strong className="text-(--blue)">Actual slope: {show(slope)}</strong>
        <span>Dashed estimate: {show(frozen)}</span>
      </div>
      <figcaption>The apex value stays zero. The square shows values halfway up the pyramid, so its corners carry half the base values. The dashed line starts from the correct midpoint but uses the slope from the central cut. Try the plane, then return to alternating signs and move the cut across the centre.</figcaption>
    </figure>
  );
}
