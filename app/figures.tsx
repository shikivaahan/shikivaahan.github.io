"use client";
import { useRef, useState } from "react";
import { gain, energy, peakStep } from "./models";
import { usePlayback } from "./usePlayback";
import { Trajectory, lastStep } from "./stability/Trajectory";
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
const series = (n: number, f: (i: number) => number) =>
  Array.from({ length: n + 1 }, (_, i) => f(i));
export function Stability() {
  const figure = useRef<HTMLElement>(null);
  const { progress, playing, play, pause, seek } = usePlayback(figure, 16, { poster: 99 / lastStep });
  const k = Math.round(progress * lastStep);
  const set = (step: number) => seek(step / lastStep);
  return (
    <figure ref={figure} data-animation="shrinking-tail">
      <Trajectory k={k} />
      <Slider title="Step" max={lastStep} value={k} set={set} />
      <div className="flex flex-wrap gap-x-4 font-medium text-blue-900">
        <button type="button" className="min-w-20 bg-blue-900 px-3 text-white" onClick={playing ? pause : play}>
          {playing ? "Pause" : progress === 1 ? "Replay" : "Play"}
        </button>
        <button type="button" onClick={() => set(0)}>Start</button>
        <button type="button" onClick={() => set(63)}>First breach</button>
        <button type="button" onClick={() => set(99)}>Peak</button>
        <button type="button" disabled={k === lastStep} onClick={() => set(k + 1)}>Next tick</button>
      </div>
      <figcaption>
        Above: the blue path joins tick positions. The vertical scale is enlarged;
        only part of the current equal-cost ellipse and the 100 mm circle is shown.
        Below: distance (solid) and squared distance (bars) each use their own peak
        as 100%. The dashed curve gives the fraction of the initial sum left,
        including all terms beyond step 500.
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
