"use client";

import { useState } from "react";
import { readings } from "./datum";

const latitudes = [0, 45, 89.9] as const;
const heights = [200, 400, 600] as const;

export default function Height() {
  const [lat, setLat] = useState<number>(2);
  const [level, setLevel] = useState<number>(1);
  const h = heights[level];
  const samples = readings(h, latitudes[lat]);
  const change = samples[2].ratio - 1;
  return (
    <figure>
      <div className="flex flex-wrap justify-between gap-2">
        <label>Latitude{" "}
          <select value={lat} onChange={(event) => setLat(+event.target.value)}>
            {latitudes.map((value, i) => <option key={i} value={i}>{value === 0 ? "Equator" : `${value}° N`}</option>)}
          </select>
        </label>
        <label>WGS84 height{" "}
          <select value={level} onChange={(event) => setLevel(+event.target.value)}>
            {heights.map((value, i) => <option key={i} value={i}>{value} km</option>)}
          </select>
        </label>
      </div>
      <div className="mt-5 grid grid-cols-3 text-center text-sm">
        {samples.map(({ name }) => <b key={name}>{name}</b>)}
        <div className="col-span-3 mt-4 text-left font-medium">Height sent to JB2008 (km)</div>
        <svg className="col-span-3 w-full" viewBox="0 0 360 90" aria-hidden="true">
          <path d="M0 45H360" stroke="var(--muted)" strokeDasharray="3 3" />
          {samples.map(({ height, name }, i) => {
            const y = 45 - (height - h) * 1.7;
            return (
              <g key={name} transform={`translate(${60 + i * 120} 0)`}>
                <path d={`M0 45V${y}`} stroke="var(--blue)" strokeWidth="3" />
                <path d={`M-28 ${y}h56`} stroke="var(--blue)" strokeWidth="2" />
                <circle cy={y} r="4" fill="var(--blue)" />
              </g>
            );
          })}
        </svg>
        {samples.map(({ height, name }) => <span key={name} className="font-medium text-[var(--blue)]">{height.toFixed(2)}</span>)}
        <div className="col-span-3 mt-5 text-left font-medium">Drag relative to WGS84</div>
        <svg className="col-span-3 w-full" viewBox="0 0 360 110" aria-hidden="true">
          {samples.map(({ ratio, name }, i) => (
            <rect key={name} x={32 + i * 120} width="56" height={ratio * 48} y={105 - ratio * 48}
              fill="#a24421" fillOpacity="0.22" stroke="#a24421" strokeWidth="1.5" />
          ))}
          <path d="M0 57H360" stroke="currentColor" strokeDasharray="3 3" />
          <path d="M0 105H360" stroke="var(--muted)" />
        </svg>
        {samples.map(({ ratio, name }) => <span key={name} className="font-medium text-[#a24421]">{ratio.toFixed(4)}×</span>)}
      </div>
      <output className="mt-4 block">Subtracting the equatorial radius {change === 0 ? "gives exactly the same height and drag here." : <>puts the spacecraft <strong>{(h - samples[2].height).toFixed(2)} km lower</strong> in the model. Drag rises by <strong>{(100 * change).toFixed(1)}%</strong>.</>}</output>
      <figcaption>
        One physical position per longitude. Only the height input changes between columns.
        The upper dashed line marks the selected height; <i>r</i> is distance from Earth’s centre in km.
        The bars start at zero. At fixed flow and spacecraft state, drag scales with density.
        These are mean ratios over longitude from the{" "}
        <a href="https://github.com/shikivaahan/leo-dynamics/blob/e070382f1560df6fbdb1842bf7ae80dc626f42f9/docs/atmosphere/evidence/validation-amendment-v1/altitude-datum.json">recorded height sweep</a>, not uncertainty bounds.
        The selector uses geodetic latitude; JB2008 receives geocentric latitude.
      </figcaption>
    </figure>
  );
}
