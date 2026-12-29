"use client";

import { memo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { history } from "./history";

type Metric = "position" | "angle";
const last = history.length - 1;
const checkpoints = history.flatMap((r, index) => r.refinement ? [index] : []);
const blue = "var(--blue)", rust = "#a24421";
const x = (index: number) => 64 + 288 * index / last;
const y = (value: number) => 18 - 19 * Math.log10(value);
const time = (index: number) => `${Math.floor(index / 6)} h ${String(index % 6 * 10).padStart(2, "0")} min`;
const prefixes = ["", "m", "µ", "n", "p"];

function format(value: number, metric: Metric) {
  const unit = metric === "position" ? "m" : "rad";
  if (!value) return `0 ${unit}`;
  const power = Math.max(0, Math.ceil(-Math.log10(value) / 3));
  return `${(value * 1000 ** power).toPrecision(3)} ${prefixes[power]}${unit}`;
}

// The clock advances continuously; rebuild markers only on crossing a saved time.
const Samples = memo(function Samples({ index, metric }: { index: number; metric: Metric }) {
  return history.map((row, i) => i === 0 ? null : (
    <g key={i} opacity={i > index ? 0.18 : 1}>
      {row.refinement && <rect x={x(i) - 5} y={y(row.refinement[metric]) - 5} width="10" height="10"
        fill="none" stroke={rust} strokeWidth="2" />}
      <circle cx={x(i)} cy={y(row[metric])} r={index === i ? 4 : 2.6} fill={blue} />
    </g>
  ));
});

export function Growth() {
  const figure = useRef<HTMLElement>(null);
  const { progress, playing, play, pause, seek } = usePlayback(figure, 18, { poster: 1 });
  const [metric, setMetric] = useState<Metric>("position");
  const index = Math.floor(progress * last);
  const row = history[index];
  const unit = metric === "position" ? "m" : "rad";
  return (
    <figure ref={figure} data-animation="horizon-growth">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label>Separation{" "}
          <select value={metric} onChange={event => setMetric(event.target.value as Metric)}>
            <option value="position">Position</option><option value="angle">Orientation</option>
          </select>
        </label>
        <strong>{time(index)}</strong>
      </div>
      <svg className="mx-auto mt-3 w-full max-w-[36rem]" viewBox="0 0 368 238" role="img"
        aria-label={`${metric === "position" ? "Position" : "Orientation"} separation over six hours on a logarithmic scale. Both comparisons grow overall. Use the time slider to read each sample.`}>
        <g fill="currentColor" fontSize="14">
          {[0, 1, 2, 3].map(power => {
            const height = y(1000 ** -power);
            return <g key={power}>
              <path d={`M64 ${height}H352`} stroke="var(--line)" />
              <text x="56" y={height + 5} textAnchor="end">1 {prefixes[power]}{unit}</text>
            </g>;
          })}
          {[0, 1, 2, 3, 4, 5, 6].map(hour => <g key={hour}>
            <path d={`M${x(hour * 6)} 18V207`} stroke="var(--line)" strokeDasharray="2 4" />
            <text x={x(hour * 6)} y="228" textAnchor="middle">{hour} h</text>
          </g>)}
        </g>
        <path d={`M${x(progress * last)} 10V207`} stroke="currentColor" strokeWidth="1.2" />
        <Samples index={index} metric={metric} />
      </svg>
      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-2 gap-y-1">
        <svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="4" fill={blue} /></svg>
        <span>Move the Sun</span><strong style={{ color: blue }}>{format(row[metric], metric)}</strong>
        <svg width="14" height="14" aria-hidden="true"><rect x="2" y="2" width="10" height="10" stroke={rust} strokeWidth="2" fill="none" /></svg>
        <span>Halve the step cap</span><strong style={{ color: rust }}>{row.refinement ? format(row.refinement[metric], metric) : "—"}</strong>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button className="min-w-20 rounded-sm bg-[var(--blue)] text-white hover:underline" onClick={playing ? pause : play}>{playing ? "Pause" : "Play"}</button>
        <input className="min-w-0" aria-label="Elapsed simulation time" type="range" min={0} max={last} step="1" value={index}
          aria-valuetext={time(index)} onChange={event => seek(Number(event.target.value) / last)} />
      </div>
      <div className="flex flex-wrap items-center gap-x-1">
        <span className="mr-1">Compare at</span>
        {checkpoints.map(i => <button key={i} aria-pressed={index === i} onClick={() => seek(i / last)}
          className="min-w-11 px-1 text-[var(--blue)] underline underline-offset-4 aria-pressed:font-bold">{i === 3 ? "½" : i / 6} h</button>)}
      </div>
      <figcaption>
        Each horizontal line is a thousand times the one below. Zero has no place on this scale.
        The clock reveals a <a href="https://github.com/shikivaahan/leo-dynamics/blob/e070382f1560df6fbdb1842bf7ae80dc626f42f9/docs/numerical-audit/evidence/post-remediation-study.json">Sun comparison</a> every ten simulated minutes.
        A dash means no <a href="https://github.com/shikivaahan/leo-dynamics/blob/e070382f1560df6fbdb1842bf7ae80dc626f42f9/docs/numerical-audit/evidence/coupled-horizon-refinement.json">refinement measurement</a> at that time. Neither series is interpolated.
      </figcaption>
    </figure>
  );
}
