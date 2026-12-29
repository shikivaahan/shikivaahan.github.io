"use client";
import { useState } from "react";
import { distance, tail, gain, energy, peakStep } from "./models";
function Slider({
  title,
  value,
  set,
  min = 0,
  max,
  unit = "",
}: {
  title: string;
  value: number;
  set: (n: number) => void;
  min?: number;
  max: number;
  unit?: string;
}) {
  return (
    <label className="block">
      <span className="flex justify-between font-medium">
        {title}
        <span>
          {value}
          {unit}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => set(e.target.valueAsNumber)}
      />
      <span className="flex justify-between text-xs">
        {" "}
        <span>
          {min}
          {unit}
        </span>
        <span>
          {max}
          {unit}
        </span>
      </span>
    </label>
  );
}
const blue = "#214eb0",
  rust = "#a24421";
function Plot({
  lines,
  x,
  description,
}: {
  lines: number[][];
  x: number;
  description: string;
}) {
  const at = (i: number) => 5 + (490 * i) / (lines[0].length - 1),
    y = (v: number) => 95 - 85 * v;
  return (
    <svg
      role="img"
      aria-label={description}
      viewBox="0 0 500 190"
      className="my-4 w-full"
    >
      <path
        d="M5 10H495M5 52.5H495M5 137.5H495M5 180H495"
        stroke="#ccd3dc"
        strokeDasharray="2 4"
      />
      <path d="M5 95H495" stroke="#8995a6" />
      <path d={`M${at(x)} 5V185`} stroke="#687485" strokeDasharray="4 4" />
      {lines.map((line, j) => (
        <g key={j} stroke={j ? rust : blue}>
          <polyline
            fill="none"
            strokeWidth="2.5"
            strokeDasharray={j ? "6 4" : undefined}
            points={line
              .map((v, i) => `${at(i).toFixed(2)},${y(v).toFixed(2)}`)
              .join(" ")}
          />
          <circle
            cx={at(x)}
            cy={y(line[x])}
            r="5"
            fill="white"
            strokeWidth="3"
          />
        </g>
      ))}
    </svg>
  );
}
const series = (n: number, f: (i: number) => number) =>
  Array.from({ length: n + 1 }, (_, i) => f(i));
const growth = [
  series(500, (k) => (2 * distance(k)) / distance(99) - 1),
  series(500, (k) => (2 * tail(k)) / tail(0) - 1),
];
export function Stability() {
  const [k, set] = useState(99);
  return (
    <figure>
      <div className="flex flex-wrap justify-between gap-2 font-medium">
        <span style={{ color: blue }}>
          Distance · {distance(k).toFixed(2)}×
        </span>
        <span style={{ color: rust }}>
          Remaining · {((100 * tail(k)) / tail(0)).toFixed(2)}%
        </span>
      </div>
      <Plot
        lines={growth}
        x={k}
        description="Distance peaks at 99 while the remaining sum decreases throughout."
      />
      <Slider title="Step" max={500} value={k} set={set} />
      <figcaption>
        Solid: distance relative to its peak. Dashed: sum left relative to its
        initial value. Both scales run from zero to 100%. The distance readout
        uses the starting distance as one unit.
      </figcaption>
    </figure>
  );
}

export function Envelope() {
  const [r, setR] = useState(0.99);
  const [angle, setAngle] = useState(90);
  const [step, setStep] = useState(99);
  const peak = peakStep(r),
    horizon = 5 * (peak + 1),
    max = gain(r, peak);
  const a = Math.cos((angle * Math.PI) / 180),
    b = Math.sin((angle * Math.PI) / 180);
  const d = (k: number) => r ** k * Math.hypot(a + k * b, b);
  const x = r ** step * (a + step * b),
    y = r ** step * b;
  // Sample the two smooth curves, always including the inspected step.
  const points = Array.from(
    new Set([
      ...series(250, (i) => Math.round((i * horizon) / 250)),
      step,
      peak,
    ]),
  ).sort((a, b) => a - b);
  const path = (f: (k: number) => number) =>
    points
      .map((k) => `${10 + (480 * k) / horizon},${165 - (150 * f(k)) / max}`)
      .join(" ");
  return (
    <figure>
      <label>
        Repeated pole{" "}
        <select
          value={r}
          onChange={(e) => {
            const pole = +e.target.value;
            setR(pole);
            setStep(peakStep(pole));
          }}
        >
          {[0.9, 0.99, 0.999].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <div className="my-4 flex flex-wrap justify-between gap-2">
        <strong style={{ color: blue }}>Chosen · {d(step).toFixed(4)}×</strong>
        <strong style={{ color: rust }}>
          Worst · {gain(r, step).toFixed(4)}×
        </strong>
      </div>
      <svg
        viewBox="0 0 500 180"
        aria-label="Distance from the origin versus step for the chosen launch and the envelope over all unit launches"
        role="img"
      >
        <path d="M10 15V165H490" fill="none" stroke="#778697" />
        <polyline
          points={path((k) => gain(r, k))}
          stroke={rust}
          strokeWidth="4"
          strokeDasharray="6 5"
          fill="none"
        />
        <polyline points={path(d)} stroke={blue} strokeWidth="2" fill="none" />
        <circle
          cx={10 + (480 * step) / horizon}
          cy={165 - (150 * d(step)) / max}
          r="5"
          fill={blue}
        />
      </svg>
      <Slider
        title="Launch angle (degrees)"
        value={angle}
        set={setAngle}
        max={180}
      />
      <Slider title="Step" value={step} set={setStep} max={horizon} />
      <p className="mt-4">
        Peak over all launches: {max.toFixed(4)}× at step {peak}. Remaining
        energy for this launch:{" "}
        {((100 * energy(r, x, y)) / energy(r, a, b)).toFixed(3)}%.
      </p>
      <figcaption>
        Solid: one unit vector measured counterclockwise from the first axis.
        Dashed: the best possible launch at each step. Vertical axis: zero to
        peak gain. Horizontal axis: zero to {horizon} steps. Curves join sampled
        integer steps; readouts use the exact selected step.
      </figcaption>
    </figure>
  );
}
