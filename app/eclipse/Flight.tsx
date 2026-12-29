"use client";

import { useState } from "react";
import runs from "./days.json";

const labels = {
  continuous: "No shadow",
  vacuum: "No drag",
  mirror: "Perfect mirror",
  lower: "Start at 700 km",
  lowerMirror: "700 km, perfect mirror",
  double: "Double density",
  quadruple: "Four times density",
  halfArea: "5 m²/kg",
  doubleArea: "20 m²/kg",
  roll: "Tip 30° out of plane",
  opposite: "Reverse tilt",
  terminator: "Rotate node by 90°",
  still: "Non-rotating air",
  cylinder: "Cylindrical shadow",
};

type Case = keyof typeof labels;
const colors = ["var(--blue)", "#a24421"];

function Chart({
  comparison,
  day,
  radius,
}: {
  comparison: number[][];
  day: number;
  radius?: boolean;
}) {
  const days = comparison.length;
  const series = [runs.reference.slice(0, days), comparison];
  const low = Math.min(
    ...series.flatMap((run) => run.map((row) => row[radius ? 1 : 0])),
  );
  const high = Math.max(
    ...series.flatMap((run) => run.map((row) => row[radius ? 2 : 0])),
  );
  const tick = radius ? 50 : high - low > 50 ? 20 : high - low > 18 ? 5 : 2;
  const bottom = Math.floor(low / tick) * tick,
    top = Math.ceil(high / tick) * tick;
  const x = (i: number) => 48 + (361 * i) / (days - 1);
  const y = (value: number) => 143 - (126 * (value - bottom)) / (top - bottom);
  const grid = [bottom, (bottom + top) / 2, top];
  if (!radius && !grid.some((v) => Math.abs(v) < (top - bottom) / 6))
    grid.push(0);
  const ticks = days === 14 ? [1, 4, 7, 10, 14] : [1, 15, 30, 45, 60, 75];
  return (
    <svg
      viewBox="0 0 434 180"
      className="mb-4 w-full"
      role="img"
      aria-label={`${radius ? "Lowest and highest sampled altitudes each day" : "Energy change in equivalent kilometres"} over ${days} days. Read values with the day slider.`}
    >
      {grid.map((v) => (
        <g key={v}>
          <path
            d={`M48 ${y(v)}h361`}
            stroke={v === 0 ? "#78879a" : "#bdc8d4"}
          />
          <text x="40" y={y(v) + 5} textAnchor="end" fill="currentColor">
            {v}
          </text>
        </g>
      ))}
      {ticks.map((t) => (
        <text
          x={x(t - 1)}
          y="168"
          textAnchor="middle"
          key={t}
          fill="currentColor"
        >
          {t}
        </text>
      ))}
      <path d={`M${x(day - 1)} 12v136`} stroke="#69798a" />
      {series.map((run, index) => {
        const points = (col: number) =>
          run.map((row, i) => `${x(i).toFixed(2)},${y(row[col]).toFixed(2)}`);
        return (
          <g key={index} stroke={colors[index]}>
            {radius && (
              <polygon
                fill={colors[index]}
                fillOpacity="0.08"
                stroke="none"
                points={[...points(1), ...points(2).reverse()].join(" ")}
              />
            )}
            {(radius ? [1, 2] : [0]).map((col) => (
              <g key={col}>
                <polyline
                  points={points(col).join(" ")}
                  fill="none"
                  strokeWidth="2.4"
                  strokeDasharray={index ? "6 4" : undefined}
                />
                <circle
                  cx={x(day - 1)}
                  cy={y(run[day - 1][col])}
                  r="3.5"
                  fill="white"
                  strokeWidth="2"
                />
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export default function Flight() {
  const [variant, setVariant] = useState<Case>("continuous");
  const [requestedDay, setDay] = useState(14);
  const comparison = runs[variant];
  const day = Math.min(requestedDay, comparison.length);
  return (
    <figure>
      <label className="mb-4 flex flex-wrap items-center justify-between gap-2">
        Compare with 800 km reference
        <select
          className="max-w-full"
          value={variant}
          onChange={(e) => {
            const next = e.currentTarget.value as Case;
            setVariant(next);
          }}
        >
          {Object.entries(labels).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {comparison.length < runs.reference.length && <p className="pb-3">
        This run ends on day {comparison.length}. Both charts stop there.
        {requestedDay > day && ` Day ${requestedDay} is outside the comparison.`}
      </p>}
      <strong>Energy change · equivalent km</strong>
      <Chart comparison={comparison} day={day} />
      <strong>Daily altitude range · km</strong>
      <Chart comparison={comparison} day={day} radius />
      <label className="block">
        Day {day} of {comparison.length}
        <input
          type="range"
          value={day}
          min={1}
          max={comparison.length}
          onChange={(e) => setDay(e.currentTarget.valueAsNumber)}
        />
      </label>
      {[runs.reference[day - 1], comparison[day - 1]].map(
        ([change, min, max], i) => (
          <div
            key={i}
            style={{ color: colors[i] }}
            className="flex flex-wrap justify-between gap-x-2"
          >
            <strong>{i ? "Dashed · comparison" : "Solid · reference"}</strong>
            <span>
              {change.toFixed(3)} km · {min.toFixed(1)}–{max.toFixed(1)} km
            </span>
          </div>
        ),
      )}
      <figcaption>
        Both axes show elapsed days, starting with the first completed day. The
        upper values are measured at day end; the lower bands enclose all
        30-second altitude samples that day. Shorter experiments show the same
        first 14 days of the reference. The bands can overlap even when the work
        differs.
      </figcaption>
    </figure>
  );
}
