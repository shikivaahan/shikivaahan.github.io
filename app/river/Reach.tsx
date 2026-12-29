"use client";

import { useState } from "react";
import { routes, sample, type Route, type Station } from "./tracer";

const dye = "#a24421";
const water = "var(--blue)";

export default function Reach() {
  const [route, setRoute] = useState<Route>("near");
  const [station, setStation] = useState<Station>("lower");
  const [farPeak, setFarPeak] = useState(9);
  const { upper, lower, visible, hidden, middle, peak, height, halfWidth, flow } = sample(route, station, farPeak);
  const detector = station === "middle" ? 217 : 373;
  const x = (minutes: number) => 48 + 28 * minutes;
  const trace = peak === null ? "M48 108H384"
    : `M48 108H${x(peak - halfWidth)}L${x(peak)} ${108 - height * 0.7}L${x(peak + halfWidth)} 108H384`;

  return (
    <figure>
      <div role="group" aria-label="Hypothetical water path" className="flex flex-wrap justify-center gap-x-5 font-medium">
        {(Object.keys(routes) as Route[]).map(key => (
          <label key={key} className="flex min-h-11 cursor-pointer items-center gap-2">
            <input type="radio" className="size-5" name="river-path" checked={route === key} onChange={() => setRoute(key)} />
            {routes[key]}
          </label>
        ))}
      </div>
      <svg viewBox="0 0 416 188" className="w-full" role="img"
        aria-label={`${routes[route]}. Flow from left to right: ${upper} upstream, ${middle} in the middle and ${lower} downstream, in cubic metres per second. Tracer enters only the hidden branch.`}>
        <g fontSize="16" fill="currentColor" textAnchor="middle">
          <text x="44" y="22">Upper</text><text x="217" y="22">Middle</text><text x="373" y="22">Lower</text>
          <text x="44" y="44">{upper} m³/s</text><text x="217" y="44">{middle} m³/s</text><text x="373" y="44">{lower} m³/s</text>
        </g>
        <g fill="none" stroke={water}>
          <path d="M4 70H84" strokeWidth={upper * 2} />
          <path d="M84 66H155" strokeWidth={visible * 2} />
          <path d={`M155 ${60 + middle}H310`} strokeWidth={middle * 2} />
          <path d="M310 70H412" strokeWidth={lower * 2} />
          <path strokeWidth={hidden * 2} d="M84 76C105 76 87 112 107 112" />
          <path strokeWidth={hidden * 2} strokeDasharray="8 4" d={route === "near"
            ? "M107 112C147 112 126 76 155 76" : route === "far"
            ? "M107 112C155 112 147 162 215 162S261 76 310 76"
            : "M107 112C163 112 145 174 191 174H213M291 174C257 132 279 76 310 76"} />
        </g>
        <g fill="none" stroke="var(--wash)" strokeWidth="2">
          <path d="M20 65l5 5-5 5M112 62l4 4-4 4M390 65l5 5-5 5" />
        </g>
        <path d="M44 53V87M373 53V87" stroke="currentColor" strokeWidth="2" />
        <circle cx={detector} cy={detector === 217 ? 60 + middle : 70} r="7" fill={dye} stroke="var(--wash)" strokeWidth="2" />
        <circle cx="107" cy="112" r="6" fill={dye} />
        <path d="M99 112H80" stroke={dye} />
        <text x="74" y="117" textAnchor="end" fill={dye} fontSize="16">Dye</text>
        <text x="106" y="143" textAnchor="middle" fontSize="15" fill="currentColor">{hidden} m³/s</text>
        {route === "spring" && <g fill="currentColor" fontSize="15">
          <text x="220" y="179">Out</text><text x="299" y="179">Spring in</text>
        </g>}
      </svg>
      <div role="group" aria-label="Detector location" className="flex flex-wrap justify-center gap-x-5 font-medium">
        {(["middle", "lower"] as const).map(key => (
          <label key={key} className="flex min-h-11 cursor-pointer items-center gap-2">
            <input type="radio" className="size-5" name="river-detector" checked={station === key} onChange={() => setStation(key)} />
            {key === "middle" ? "Sample middle" : "Sample lower"}
          </label>
        ))}
      </div>
      {route === "far" && station === "lower" && <label className="block px-4">
        Time to peak <b className="float-right">{farPeak} min</b>
        <input type="range" min="4" max="10" value={farPeak} onChange={event => setFarPeak(event.target.valueAsNumber)} />
      </label>}
      <svg viewBox="0 0 416 165" className="w-full" aria-hidden="true">
        <g fill="currentColor" fontSize="15">
          <text x="48" y="22">Dye concentration (µg/L)</text>
          {[0, 50, 100].map(value => <g key={value} transform={`translate(0 ${108 - value * 0.7})`}>
            <path d="M48 0H384" stroke="var(--line)" />
            <text x="39" y="5" textAnchor="end">{value}</text>
          </g>)}
          {[0, 2, 4, 6, 8, 10, 12].map(time => <text key={time} x={x(time)} y="130" textAnchor="middle">{time}</text>)}
          <text x="216" y="155" textAnchor="middle">Minutes since release</text>
        </g>
        <path d={trace} fill={dye} fillOpacity="0.1" stroke={dye} strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <output className="block text-center font-medium">
        At {flow} m³/s: {peak === null ? "no dye passes here" : `peak of ${height} µg/L at ${peak} min`}.
      </output>
      <figcaption>Imaginary river, flowing left to right. Line width represents discharge. Dashes mark possible hidden paths. The rust dot on the main channel marks the detector.</figcaption>
    </figure>
  );
}
