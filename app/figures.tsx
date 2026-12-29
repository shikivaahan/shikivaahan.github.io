"use client";
import { useState } from "react";
import { distance, tail, work, factor, pressure } from "./models";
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
const optical = [series(180, (i) => work(i - 90) / 0.4)];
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
export function Eclipse() {
  const [a, set] = useState(-35);
  return (
    <figure>
      Normalised work · {work(a).toFixed(4)}
      <Plot
        lines={optical}
        x={a + 90}
        description="Work is positive at negative tilts, zero at face-on and edge-on."
      />
      <Slider
        title="Mirror tilt"
        unit="°"
        min={-90}
        max={90}
        value={a}
        set={set}
      />
      <figcaption>
        Work per orbit in the ideal mirror model below. The centre line is zero;
        top and bottom guides are +0.4 and −0.4.
      </figcaption>
    </figure>
  );
}
export function Gauge() {
  const [angle, set] = useState(30);
  return (
    <figure>
      <Slider
        title="Shared scale angle"
        min={29}
        max={31}
        unit="°"
        value={angle}
        set={set}
      />
      {[-1, 131].map((d, i) => (
        <div key={d} className="mt-4 flex flex-wrap justify-between gap-1">
          <strong>{i ? "Nose" : "Tap 13"}</strong>
          {[d - 2, d + 2]
            .map((m) => pressure(m, angle).toFixed(2))
            .join(" to ")}{" "}
          Pa
        </div>
      ))}
      <figcaption>
        Bounds from ±2 mm on each displacement at the selected angle. Compare
        both ends of the slider to find the full range.
      </figcaption>
    </figure>
  );
}
export function Heat() {
  const [n, setN] = useState(20),
    [s, setS] = useState(0.625),
    [t, set] = useState(1);
  const g = factor(n, s);
  return (
    <figure>
      <div className="flex flex-wrap gap-5">
        <label>
          Intervals{" "}
          <select value={n} onChange={(e) => setN(+e.target.value)}>
            {[10, 20, 40, 80, 160].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          σ{" "}
          <select value={s} onChange={(e) => setS(+e.target.value)}>
            {[0.4, 0.5, 0.625].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>
      <Plot
        lines={[
          series(
            n,
            (j) => Math.sin(((n - 1) * Math.PI * j) / n) * (g / 1.5) ** t,
          ),
        ]}
        x={n / 2}
        description="Highest sine mode across the grid, with alternating neighbouring signs."
      />
      <Slider title="Time step" value={t} set={set} max={8} />
      <div className="mt-4">
        Factor {g.toFixed(4)} · Signed amplitude {(g ** t).toFixed(4)}
      </div>
      <figcaption>
        One unit mode, not a measured error. The vertical limits expand as ±1.5
        to the power of the step. Use the amplitude to compare growth. The
        centre dot marks the midpoint.
      </figcaption>
    </figure>
  );
}
