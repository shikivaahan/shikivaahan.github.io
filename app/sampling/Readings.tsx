"use client";

import { useState } from "react";
import { darkness, duration, experiment, firstAlarm, omega, tilt } from "./strobe";

const rust = "#a24421";
const blue = "var(--blue)";
const x = (t: number) => 32 + 5 * t;
const y = (a: number) => 82 - 65 * a;
const wave = Array.from({ length: 401 }, (_, i) => `${x(i / 5)},${y(Math.cos(omega * i / 5))}`).join(" ");
const format = (v: number) => Math.abs(v) < 0.005 ? "0.00" : v.toFixed(2);

export function Strobe() {
  const [step, setStep] = useState(10);
  const [fraction, setFraction] = useState(0);
  const [shadow, setShadow] = useState(false);
  const [entry, setEntry] = useState(32.5);
  const { bins, estimate, exact } = experiment(step, fraction, shadow ? entry : null);
  const missed = shadow && !bins.some(bin => bin.dark);
  return <figure>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <label>Step <select value={step} onChange={e => setStep(Number(e.target.value))}>
        {[10, 9.5, 5, 2.5, 1, 0.5].map(s => <option key={s} value={s}>{s} s</option>)}
      </select></label>
      <label>Read at <select value={fraction} onChange={e => setFraction(Number(e.target.value))}>
        <option value={0}>start</option><option value={0.25}>quarter step</option><option value={0.5}>midpoint</option>
      </select></label>
      <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={shadow} onChange={e => setShadow(e.target.checked)} />5 s shadow</label>
    </div>
    {shadow && <label className="mt-3 block">Shadow from {entry.toFixed(1)} to {(entry + darkness).toFixed(1)} s
      <input type="range" min={30} max={40} step={0.5} value={entry} onChange={e => setEntry(Number(e.target.value))} />
    </label>}
    <div className="mt-4 text-sm">First eight readings · tilt direction seen along the Sun line</div>
    <svg viewBox="0 0 448 60" className="w-full" role="img" aria-label={`First eight directions in degrees: ${bins.slice(0, 8).map(b => Math.round((b.time % 10) * 36)).join(", ")}`}>
      {bins.slice(0, 8).map(({ time, dark }, i) => <g key={i} transform={`translate(${28 + i * 56} 29)`}>
        <circle r="21" fill={dark ? "var(--line)" : "none"} stroke="var(--muted)" />
        <path d="M-21 0H21M0 -21V21" stroke="var(--muted)" opacity="0.35" />
        <g transform={`rotate(${-36 * time})`} stroke={rust} strokeWidth="3">
          <path d="M0 0H21" /><circle cx="21" r="2.5" fill={rust} />
        </g>
      </g>)}
    </svg>
    <div className="mt-3 text-sm">Sideways acceleration (mm/s²)</div>
    <svg viewBox="0 0 462 190" className="w-full" role="img" aria-label={`Held acceleration over ${duration} seconds, compared with eight cosine cycles. ${missed ? "No reading in shadow." : ""}`}>
      <path d="M32 17V147M32 82H432" stroke="var(--muted)" />
      <g fontSize="17" fill="currentColor" textAnchor="end">
        <text x="25" y="23">1</text><text x="25" y="88">0</text><text x="25" y="153">−1</text>
        {[0, 20, 40, 60, 80].map(t => <text key={t} textAnchor="middle" x={x(t)} y="177">{t}{t === 80 && " s"}</text>)}
      </g>
      <polyline points={wave} fill="none" stroke={blue} strokeWidth="2.2" />
      {shadow && <g>
        <rect x={x(entry)} y="6" width={5 * darkness} height="151" fill="var(--wash)" />
        <rect x={x(entry)} y="6" width={5 * darkness} height="151" fill="currentColor" opacity="0.13" />
        <path d={`M${x(entry)} ${y(Math.cos(omega * entry))}V82h${5 * darkness}V${y(Math.cos(omega * (entry + darkness)))}`} fill="none" stroke={blue} strokeWidth="2.2" />
      </g>}
      {bins.map(({ start, end, time, acceleration }) => <g key={start}>
        <rect x={x(start)} width={5 * (end - start)} y={Math.min(82, y(acceleration))} height={65 * Math.abs(acceleration)} fill={rust} opacity="0.13" />
        <path d={`M${x(start)} ${y(acceleration)}H${x(end)}`} stroke={rust} strokeWidth="2" />
        <circle cx={x(time)} cy={y(acceleration)} r={step >= 2.5 ? 3.5 : 1.5} fill={rust} />
      </g>)}
    </svg>
    <output className="flex flex-wrap justify-between gap-x-4 font-medium">
      <span style={{ color: rust }}>Held: {format(estimate)} mm/s</span>
      <span style={{ color: blue }}>Exact: {format(exact)} mm/s</span>
      {missed && <span className="w-full text-sm">No reading fell in the shadow.</span>}
    </output>
    <figcaption>Each dot sets the height of one horizontal bar. Count the shaded area below zero as negative to get the change in sideways velocity. The blue curve is the prescribed acceleration. The grey band, when present, cuts out five seconds of light.</figcaption>
  </figure>;
}

const burst = Array.from({ length: 101 }, (_, i) => `${110 + i},${110 - 7 * (tilt(40 + i / 10) - 30)}`).join(" ");

export function Alarm() {
  const [interval, setIntervalSeconds] = useState(10);
  const alarm = firstAlarm(interval);
  return <figure>
    <label>Inspect every <select value={interval} onChange={e => setIntervalSeconds(Number(e.target.value))}>
      {[10, 5, 2, 1].map(s => <option key={s} value={s}>{s} s</option>)}
    </select></label>
    <svg viewBox="0 0 400 151" className="w-full" role="img" aria-label="Between 40 and 50 seconds the tilt rises from 30 to 42 degrees and falls back. Dots mark inspections.">
      <g transform="translate(53 0)">
        <path d="M0 110H320M0 26H320" stroke="var(--line)" />
        <path d="M0 68H320" stroke={rust} strokeDasharray="5 4" />
        <path d="M0 110H110M210 110H320" stroke={blue} strokeWidth="2" />
        <polyline points={burst} fill="none" stroke={blue} strokeWidth="2" />
        <g fontSize="16" fill="currentColor">
          {[30, 36, 42].map(a => <text key={a} x="-8" y={115 - (a - 30) * 7} textAnchor="end">{a}°</text>)}
          {[30, 40, 50, 60].map(t => <text key={t} x={(t - 29) * 10} y="138" textAnchor="middle">{t} s</text>)}
        </g>
        {Array.from({length: 30 / interval + 1}, (_, i) => {
          const t = 30 + interval * i;
          return <circle key={t} cx={(t - 29) * 10} cy={110 - (tilt(t) - 30) * 7} r="4" fill={tilt(t) > 36 ? rust : "currentColor"} />;
        })}
      </g>
    </svg>
    <output className="font-medium">{alarm === null ? "No alarm in 80 s" : `First alarm at ${alarm} s`}</output>
    <figcaption>The monitor sees only the dots. It raises an alarm above 36°. The line shows a prescribed excursion, enlarged here from 29 to 61 seconds.</figcaption>
  </figure>;
}
