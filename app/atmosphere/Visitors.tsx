"use client";

import { useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { density, lookups } from "./lookup";

const x = (height: number) => 39 + (height - 700) * 29;
const y = (rho: number) => 180 - (rho - 21) * 48;
const profile = Array.from({ length: 101 }, (_, i) => {
  const h = 700 + i / 10;
  return `${x(h)},${y(density(h))}`;
}).join(" ");
const blue = "var(--blue)";
const rust = "#a24421";
const percent = (error: number) => `${error > 0 ? "+" : ""}${(100 * error).toFixed(2)}%`;

export default function Visitors() {
  const ref = useRef<HTMLElement>(null);
  const { progress, playing, play, pause, seek } = usePlayback(ref, 9, { poster: 1 });
  const [width, setWidth] = useState(10);
  const [highFirst, setHighFirst] = useState(false);
  const rows = useMemo(() => lookups(width, highFirst), [width, highFirst]);
  const index = Math.min(2, Math.floor(progress * 3));
  const step = progress * 3 - index;
  const current = rows[index];
  const arrived = step >= 0.35;
  const answered = index + Number(arrived);
  const phase = !arrived ? "Looking up" : current.hit ? "Hit" : "Miss";
  const status = `${phase} at ${current.height} km`;

  return (
    <figure ref={ref} data-animation="atmosphere-visitors">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label>First request{" "}
          <select value={Number(highFirst)} onChange={e => setHighFirst(Boolean(+e.target.value))}>
            <option value="0">702.3 km</option><option value="1">707.6 km</option>
          </select>
        </label>
        <label>Cell width{" "}
          <select value={width} onChange={e => setWidth(+e.target.value)}>
            <option value="10">10 km</option><option value="5">5 km</option><option value="0.25">250 m</option>
          </select>
        </label>
      </div>
      <svg className="mt-4 w-full" viewBox="0 0 360 221" aria-hidden="true" fontSize="12" fill="currentColor">
        <text x="2" y="13">Density (pg/m³)</text>
        <text x="211" y="13" fill={blue}>Direct</text>
        <text x="270" y="13" fill={rust}>Stored</text>
        {Array.from({ length: 10 / width + 1 }, (_, i) => (
          <path key={i} d={`M${x(700 + i * width)} 30V190`} stroke="var(--line)" />
        ))}
        {[21, 22, 23, 24].map(rho => (
          <g key={rho} transform={`translate(0 ${y(rho)})`}>
            <text x="30" y="4" textAnchor="end">{rho}</text>
            <path d="M39 0H329" stroke="var(--line)" />
          </g>
        ))}
        {[700, 705, 710].map(h => <text key={h} x={x(h)} y="210" textAnchor="middle">{h} km</text>)}
        <polyline points={profile} fill="none" stroke={blue} strokeWidth="2" />
        {rows.map(({ height, answer, direct, hit, left }, i) => {
          const span = i < index ? 1 : Math.min(1, Math.max(0, (step - 0.35) / 0.3));
          const xx = x(height);
          const yy = y(answer);
          return <g key={height} opacity={i > index ? 0 : 1}>
            <circle cx={xx} cy={y(direct)} r="3.6" fill="white" stroke={blue} strokeWidth="1.7" />
            {i < answered && <>
              {hit ? <path d={`M${xx} ${yy}V${yy + (y(direct) - yy) * span}`} stroke={rust} strokeDasharray="3 2" strokeWidth="2" />
                : <path d={`M${xx + (x(left) - xx) * span} ${yy}H${xx + (x(left + width) - xx) * span} `} stroke={rust} strokeWidth="2.5" />}
              <rect x={xx - 3} y={yy - 3} width="6" height="6" fill={rust} />
            </>}
          </g>;
        })}
        <g transform={`translate(${x(current.height)} ${26 + (y(current.answer) - 26) * Math.min(1, step / 0.35)})`}>
          <path d="M-5 -13H5L0 -5Z" fill="currentColor" />
        </g>
      </svg>
      <div className="grid grid-cols-4 gap-y-1 text-right text-sm">
        <b className="text-left">Request</b><b style={{ color: blue }}>Direct</b><b style={{ color: rust }}>Returned</b><b>Drag error</b>
        {rows.map((r, i) => <div className="contents" key={r.height}>
          <span className="text-left">{r.height} km</span><span>{r.direct.toFixed(3)}</span>
          <span>{i < answered ? r.answer.toFixed(3) : "—"}</span><strong>{i < answered ? percent(r.error) : "—"}</strong>
        </div>)}
      </div>
      <div className="mt-4 flex items-center gap-4">
        <button className="min-w-20 bg-[var(--blue)] px-3 text-white hover:underline" onClick={playing ? pause : play}>{playing ? "Pause" : progress === 1 ? "Replay" : "Play"}</button>
        <input aria-label="Request sequence" type="range" min="0" max="900" value={Math.round(progress * 900)} aria-valuetext={status} onChange={e => seek(+e.target.value / 900)} />
      </div>
      <output className="mt-2 block min-h-[3em]">
        <strong>{status}.</strong>{" "}{!arrived ? "Which cell contains this height?" : current.hit ? `Reuse the density from ${current.source} km.` : "Calculate the density and store it for this cell."}
      </output>
      <figcaption>Three requests to an initially empty table, in processing order, not flight time. The blue curve gives the direct calculation. Each brown line spans a filled cell; the dashed gap shows the error on a hit. At a boundary the cell to the right wins. Densities are in picograms per cubic metre.</figcaption>
    </figure>
  );
}
