"use client";

import { useState } from "react";
import sections from "./sections.json";

const { rows, scale } = sections;

const methods = [
  { id: "pooled", label: "Average the overlap" },
  { id: "maximum", label: "Keep the higher value" },
  { id: "matched", label: "Fly all at full power" },
  { id: "polar", label: "Fit three full-power runs" },
];
const tracks = [0, 10, 20, 30, 40];
const ticks = [150, 250, 350, 450];
const x = (tas: number) => 46 + ((tas - 125) * 420) / 350;
const y = (alt: number) => 238 - alt * 10;
const power = (p: number) => 494 - 0.92 * p;
const paths = tracks.map((i) =>
  rows.map(({ lines }, h) => `${x(lines[0][i])},${y(h)}`).join(" "),
);

export default function PowerMap() {
  const [method, choose] = useState(0);
  const [alt, change] = useState(10);
  const { lines, partial } = rows[alt];
  const [tas, truth, climb] = lines;
  const estimate = lines[3 + method];
  const at = estimate.indexOf(Math.max(...estimate));
  const section = (values: number[]) =>
    values.map((p, i) => `${x(tas[i])},${power(p)}`).join(" ");
  const mixed = method < 2;
  const anchors = method === 2 ? tracks : [0, 10, 30];
  const label = `${(alt * 1000).toLocaleString("en-US")} ft`;
  const summary = `At ${label}, the map peaks at ${150 + at * 5} KCAS within the test range. At 350 KCAS it gives ${estimate[40].toFixed(1)} ft/s; the full-power model gives ${truth[40].toFixed(1)} ft/s.`;

  return (
    <figure>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="grid gap-1 font-medium">
          Reconstruction
          <select value={method} onChange={(e) => choose(+e.target.value)}>
            {methods.map(({ id, label }, i) => (
              <option key={id} value={i}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex-[1_1_12rem] font-medium">
          <span className="flex justify-between gap-2">
            Altitude <span>{label}</span>
          </span>
          <input
            type="range"
            min={0}
            max={20}
            value={alt}
            aria-valuetext={label}
            onChange={(e) => change(e.target.valueAsNumber)}
          />
        </label>
      </div>
      <svg
        className="mx-auto mt-3 block w-full max-w-xl"
        viewBox="-6 0 488 553"
        role="img"
        aria-label={`${methods[method].label}. ${summary}`}
        fontSize="19"
        fill="currentColor"
      >
        <text x="0" y="20">
          Altitude (kft)
        </text>
        <text x="178" y="20">
          0
        </text>
        {scale.slice(0, 8).map((color, i) => (
          <rect
            key={color}
            x={196 + i * 24}
            y={6}
            width={24}
            height={14}
            fill={color}
          />
        ))}
        <text x="395" y="20">
          200 ft/s
        </text>
        {[0, 5, 10, 15, 20].map((h) => (
          <g key={h}>
            <text x="36" y={y(h) + 6} textAnchor="end">
              {h}
            </text>
            <path d={`M46 ${y(h)}h420`} stroke="#c7d1db" />
          </g>
        ))}
        <image
          href={`/flight/model-${methods[method].id}.png`}
          x="46"
          y="38"
          width="420"
          height="200"
          preserveAspectRatio="none"
        />
        {paths.map((points, i) => (
          <polyline
            key={i}
            points={points}
            fill="none"
            stroke="white"
            strokeWidth="2.4"
            strokeDasharray={anchors.includes(tracks[i]) ? undefined : "5 5"}
            opacity={method === 3 && !anchors.includes(tracks[i]) ? 0 : 1}
          />
        ))}
        <path d={`M46 ${y(alt)}h420`} stroke="white" strokeWidth="5" />
        <path d={`M46 ${y(alt)}h420`} stroke="currentColor" strokeWidth="2.5" />
        <text x="0" y="290">
          Power and climb rate (ft/s)
        </text>
        {[0, 50, 100, 150, 200].map((p) => (
          <g key={p}>
            <text x="36" y={power(p) + 6} textAnchor="end">
              {p}
            </text>
            <path d={`M46 ${power(p)}h420`} stroke="#c7d1db" />
          </g>
        ))}
        {ticks.map((v) => (
          <g key={v} textAnchor="middle">
            <text x={x(v)} y="260">
              {v}
            </text>
            <path d={`M${x(v)} 310v184`} stroke="#c7d1db" />
            <text x={x(v)} y="517">
              {v}
            </text>
          </g>
        ))}
        <text x="256" y="545" textAnchor="middle">
          True airspeed (kt)
        </text>
        <g fill="none" strokeWidth="3.5">
          <polyline
            points={section(climb)}
            stroke="#a24421"
            strokeDasharray="2 6"
            strokeLinecap="round"
          />
          <polyline
            points={section(estimate)}
            stroke="var(--blue)"
            strokeWidth="5"
          />
          <polyline
            points={section(truth)}
            stroke="currentColor"
            strokeDasharray="10 6"
          />
        </g>
        {anchors.map((i) => (
          <circle key={i} cx={x(tas[i])} cy={power(truth[i])} r="5" />
        ))}
        {mixed &&
          partial.map((p, i) => (
            <rect
              key={i}
              x={x(tas[i * 20]) - 5}
              y={power(p) - 5}
              width="10"
              height="10"
              fill="white"
              stroke="currentColor"
              strokeWidth="2"
            />
          ))}
      </svg>
      <div className="my-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium">
        <span className="text-[var(--blue)]">Solid: map</span>
        <span>Dashed: full power</span>
        <span className="text-[#a24421]">Dotted: full-power climb</span>
      </div>
      <div>{summary}</div>
      <figcaption>
        Model only. White tracks show input speeds; the black line selects the
        section below. Circles mark full-thrust inputs
        {mixed
          ? "; squares mark 80% thrust. The 150-knot runs share one track."
          : "."}
        {method === 3 &&
          " Beyond the last circle the fit extrapolates. Its blue line coincides with the model."}{" "}
        Bands are 25 ft/s wide. Section curves are sampled every 5 calibrated
        knots.
      </figcaption>
    </figure>
  );
}
