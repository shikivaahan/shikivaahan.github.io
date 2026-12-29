"use client";

import { useState } from "react";
import data from "../../public/gauge/curves.json";

const blue = "var(--blue)",
  rust = "#a24421";
type Point = [number, number];

function area(points: Point[]) {
  let sum = 0;
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i],
      [a, b] = points[i - 1];
    sum += ((x - a) * (y + b)) / 2;
  }
  return sum;
}

function Chart({
  lines,
  label,
  xTicks,
  yTicks,
  description,
}: {
  lines: Point[][];
  label: string;
  xTicks: number[];
  yTicks: number[];
  description: string;
}) {
  const X = (x: number) => 54 + (392 * x) / xTicks[xTicks.length - 1];
  const Y = (y: number) =>
    205 - (186 * (y - yTicks[0])) / (yTicks[yTicks.length - 1] - yTicks[0]);
  const coords = (points: Point[]) =>
    points.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ");
  return (
    <svg
      viewBox="0 0 472 264"
      className="my-3 w-full"
      role="img"
      aria-label={description}
      fontSize="16"
      fill="currentColor"
    >
      {yTicks.map((y) => (
        <g key={y}>
          <text x="45" y={Y(y) + 5} textAnchor="end">
            {y}
          </text>
          <path
            d={`M54 ${Y(y)}h392`}
            stroke={
              y === (lines.length === 1 ? 1 : 0)
                ? "var(--muted)"
                : "var(--line)"
            }
          />
        </g>
      ))}
      {xTicks.map((x) => (
        <text key={x} x={X(x)} y="229" textAnchor="middle">
          {x}
        </text>
      ))}
      <text x="250" y="256" textAnchor="middle">
        {label}
      </text>
      {lines.map((line, i) => (
        <g key={i} fill={i ? rust : blue}>
          <polyline
            points={coords(line)}
            fill="none"
            stroke={i ? rust : blue}
            strokeWidth="2"
            strokeDasharray={i ? "6 4" : undefined}
          />
          {line.map(([x, y], j) =>
            i ? (
              <rect
                key={j}
                x={X(x) - 3.5}
                y={Y(y) - 3.5}
                width="7"
                height="7"
              />
            ) : (
              <circle key={j} cx={X(x)} cy={Y(y)} r="3.8" />
            ),
          )}
        </g>
      ))}
    </svg>
  );
}

function pressure(cp: number[], folded: boolean) {
  const first: Point[] = [],
    second: Point[] = [];
  data.x.forEach((x, i) => {
    if (folded) {
      const p: Point = [Math.abs(data.y[i]), cp[i]];
      if (x <= 0.303) first.push(p);
      if (x >= 0.303) second.push(p);
    } else {
      if (data.y[i] <= 0) first.push([x, cp[i]]);
      if (data.y[i] >= 0) second.push([x, cp[i]]);
    }
  });
  // Synthetic closing points belong to the integral only, not the tap markers.
  const edge: Point = [folded ? 0 : 1, cp[0]];
  if (folded) {
    first.sort((a, b) => a[0] - b[0]);
    second.sort((a, b) => a[0] - b[0]);
    return {
      lines: [first, second],
      force: 2 * (area(first) - area([edge, ...second])),
    };
  }
  const loop: Point[] = data.y.map((y, i) => [y, cp[i]]);
  const tail: Point = [0, cp[0]];
  return { lines: [first, second], force: area([tail, ...loop, tail]) };
}

const measuredDrag = pressure(data.measured, true).force;

function Surface() {
  const [folded, setFolded] = useState(true);
  const [ideal, setIdeal] = useState(false);
  const { lines, force } = pressure(ideal ? data.ideal : data.measured, folded);
  return (
    <figure>
      <div className="flex flex-wrap gap-3">
        <label>
          Pressure data
          <select
            className="block"
            value={ideal ? "ideal" : "run"}
            onChange={(e) => setIdeal(e.target.value === "ideal")}
          >
            <option value="run">Tunnel readings</option>
            <option value="ideal">Inviscid control</option>
          </select>
        </label>
        <label>
          Reconstruction
          <select
            className="block"
            value={folded ? "fold" : "loop"}
            onChange={(e) => setFolded(e.target.value === "fold")}
          >
            <option value="fold">Fold by thickness</option>
            <option value="loop">Keep both surfaces</option>
          </select>
        </label>
      </div>
      <div className="mt-4">
        Pressure coefficient ·{" "}
        <span style={{ color: blue }}>
          {folded ? "Front" : "Lower"} (solid)
        </span>{" "}
        ·{" "}
        <span style={{ color: rust }}>
          {folded ? "Rear" : "Upper"} (dashed)
        </span>
      </div>
      <Chart
        lines={lines}
        yTicks={[-1, -0.5, 0, 0.5, 1]}
        xTicks={folded ? [0, 0.025, 0.05, 0.075] : [0, 0.25, 0.5, 0.75, 1]}
        label={folded ? "Half-thickness |y| / c" : "Chord position x / c"}
        description={
          folded
            ? "Front pressure exceeds rear near the axis but falls below it towards maximum thickness."
            : "Staggered upper and lower taps trace rapid acceleration at the nose and slower recovery aft."
        }
      />
      <output className="font-semibold">
        Axial pressure coefficient: {force.toFixed(5)}
      </output>
      <figcaption>
        Markers show the 16 stations.{" "}
        {folded
          ? "Double the signed area between the curves, holding the first rear value back to zero thickness."
          : "Use the signed height change between taps around the section, not the area in this chordwise plot."}{" "}
        {ideal && "The exact inviscid drag is zero."}
      </figcaption>
    </figure>
  );
}

function Wake() {
  const [head, setHead] = useState(data.outer);
  const r: Point[] = data.z.map((z, i) => [z, Math.sqrt(data.head[i] / head)]);
  const drag = (2 * area(r.map(([z, u]) => [z, u * (1 - u)]))) / data.chord;
  return (
    <figure>
      <label>
        Freestream reference
        <select
          className="block max-w-full"
          value={head}
          onChange={(e) => setHead(Number(e.target.value))}
        >
          <option value={data.outer}>Six outer tubes</option>
          <option value={Math.max(...data.head)}>Maximum head</option>
          <option value={data.upstream}>Upstream Pitot at 33° scale</option>
          <option value={data.matchPressure}>Match pressure drag</option>
          <option value={data.matchReport}>Match report total</option>
        </select>
      </label>
      <div className="mt-4">
        Speed ratio · reference head {head.toFixed(2)} mm
      </div>
      <Chart
        lines={[r]}
        xTicks={[0, 15, 30, 45, 60]}
        yTicks={[0.9, 0.95, 1, 1.05]}
        label="Across the rake (mm)"
        description={`Wake velocity relative to the chosen freestream falls to ${Math.min(...r.map((p) => p[1])).toFixed(3)} near 30 mm. Points above unity count against drag.`}
      />
      <output className="block font-semibold">
        Wake drag: {drag.toFixed(5)} · Residual:{" "}
        {(Math.round((drag - measuredDrag) * 1e5) / 1e5).toFixed(5)}
      </output>
      <figcaption>
        Unity marks undisturbed flow. The residual subtracts the folded tunnel
        pressure estimate. The last two choices solve for a reference to give a
        target force; neither is a measured calibration.
      </figcaption>
    </figure>
  );
}

export default function Survey({ wake = false }: { wake?: boolean }) {
  return wake ? <Wake /> : <Surface />;
}
