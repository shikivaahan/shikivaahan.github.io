"use client";

import { useRef, useState } from 'react';
import { usePlayback } from '../usePlayback';
import Playback from '../contracts/Playback';
import { handoff } from './bounds';

const stages = ['Read the stored point', 'Attach the line certificate', 'Include the input uncertainty',
  'Multiply by 1.5', 'Allow one final rounding'];
const x = (value: number) => 224 + 5.7 * value;
const y = (stage: number) => 40 + 49 * stage;
const units = (value: number) => value === 0 ? '0' : `${value}D`.replace('-', '−');
const blue = 'var(--blue)';

export default function Handoff() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 12, { poster: 1 });
  const [z, setZ] = useState(1);
  const [e, setE] = useState(0);
  const [radius, setRadius] = useState(4);
  const { rows, within, sign } = handoff(z, e, radius);
  const step = 4 * clock.progress;
  const i = Math.floor(step);
  const current = rows[i];
  const next = rows[Math.min(i + 1, 4)];
  const center = current.center + (next.center - current.center) * (step - i);
  const width = current.width + (next.width - current.width) * (step - i);
  const slope = rows[4];
  const explanation = [
    `The machine has z = ${units(z)}. The intended point can be ${units(e)} away.`,
    `Read p = ${units(rows[1].center)} from the returned cell. Allow R = ${units(radius)} for the line at z.`,
    `The line has slope two. Include another 2e = ${units(2 * e)} to reach the line at x.`,
    `Scale both the answer and its allowance: 1.5 × ${units(rows[2].width)} = ${units(rows[3].width)}.`,
    `Add D for rounding. The model returns ${units(slope.center)}. The slope at x lies in [${units(slope.center - slope.width)}, ${units(slope.center + slope.width)}].`,
  ];
  return <figure ref={figure} data-animation="slope-certificate">
    <div className="flex flex-wrap gap-3">
      <label className="grid gap-1">Stored z
        <select value={z} onChange={event => setZ(+event.target.value)}>
          {[-2, -1, 0, 1, 2].map(v => <option value={v} key={v}>{units(v)}</option>)}
        </select>
      </label>
      <label className="grid gap-1">Input radius e
        <select value={e} onChange={event => setE(+event.target.value)}>
          {[0, .5, 1, 2].map(v => <option value={v} key={v}>{units(v)}</option>)}
        </select>
      </label>
      <label className="grid gap-1">Line certificate
        <select value={radius} onChange={event => setRadius(+event.target.value)}>
          <option value={4}>General · R = 4D</option>
          <option value={0}>Shifted · R = 0</option>
        </select>
      </label>
    </div>
    <svg viewBox="0 0 344 260" className="mx-auto mt-4 w-full max-w-[29rem]" fill="currentColor" fontSize="13" aria-hidden="true">
      {[-16, -8, 0, 8, 16].map(tick => <g key={tick}>
        <text x={x(tick)} y="14" textAnchor="middle">{units(tick)}</text>
        <path d={`M${x(tick)} 21V251`} stroke={tick ? 'var(--line)' : 'var(--ink)'} strokeDasharray={tick ? '3 3' : undefined} />
      </g>)}
      {rows.map((row, j) => {
        const previous = rows[j - 1];
        const end = Math.min(step, j);
        const c = j <= step ? row.center : center;
        const r = j <= step ? row.width : width;
        return <g key={row.name}>
          <text x="2" y={y(j) - 3} fontWeight={i === j ? '700' : '400'} fill={j > i ? 'var(--muted)' : 'currentColor'}>{row.name}</text>
          <path d={`M110 ${y(j)}H338`} stroke="var(--line)" />
          {j <= i && <text x="2" y={y(j) + 14} fill={blue}>{units(row.center)} ± {units(row.width)}</text>}
          {previous && j <= i + 1 && <>
            <path d={`M${x(previous.center - previous.width)} ${y(j-1)} H${x(previous.center + previous.width)} L${x(c+r)} ${y(end)} H${x(c-r)}Z`} fill={blue} opacity=".14" />
            <path d={`M${x(previous.center)} ${y(j-1)} L${x(c)} ${y(end)}`} stroke={blue} strokeWidth="1.5" />
          </>}
          {j <= i && <g stroke={blue} strokeWidth="2">
            <path d={`M${x(c-r)} ${y(j)}h${r*11.4}m0 -6v12M${x(c-r)} ${y(j)-6}v12`} />
            <circle cx={x(c)} cy={y(j)} r="3.5" fill={blue} />
          </g>}
        </g>;
      })}
      <path d={`M${x(center-width)} ${y(step)}H${x(center+width)}`} stroke={blue} strokeWidth="4" strokeLinecap="round" />
      <circle cx={x(center)} cy={y(step)} r="5" stroke="white" strokeWidth="1.5" fill={blue} />
    </svg>
    <div aria-live={clock.playing ? 'off' : 'polite'} className="grid gap-2">
      <div className="min-h-[4.5em]"><strong>{stages[i]}.</strong> {explanation[i]}</div>
      <div className="flex flex-wrap justify-between gap-x-3 border-t border-(--line) pt-2">
        <span>Within 8D? <strong>{i < 4 ? 'Pending' : within ? 'Yes' : 'Not established'}</strong></span>
        <span>Sign: <strong>{i < 4 ? 'Pending' : sign}</strong></span>
      </div>
    </div>
    <Playback clock={clock} stages={stages} label="Propagate the guarantee" />
    <figcaption>Switch the certificate and watch the ends of each interval, then replay the calculation. The dots show the stored numbers and their scaled values. Only the horizontal rows are bounds; the ribbon connects successive steps. D = 2<sup>−50</sup>. This example models the arithmetic, not a proof checker.</figcaption>
  </figure>;
}
