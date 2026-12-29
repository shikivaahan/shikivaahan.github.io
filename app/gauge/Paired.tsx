"use client";

import { useState } from 'react';
import data from '../../public/gauge/curves.json';
import { outerTube, wake } from './wake';

const baseline = wake(data, null);
const x = (z: number) => 38 + 4.9 * z;
const y = (c: number) => 142 - c * 40000;

export default function Paired() {
  const [outer, setOuter] = useState(2);
  const [inner, setInner] = useState(-2);
  const { datum, contributions, drag } = wake(data, null, outer, inner);
  return <figure>
    <strong>How much does each tube add to the drag coefficient?</strong>
    <svg viewBox="0 0 340 212" className="mx-auto my-3 block w-full max-w-lg" role="img" aria-label={`The six end tubes also set the reference. At the centre the contribution changes from ${baseline.contributions[9].toFixed(5)} to ${contributions[9].toFixed(5)}.`}>
      {[-1, 0, 1, 2, 3].map(v => <g key={v}>
        <path d={`M32 ${y(v / 1000)}H334`} stroke={v ? 'var(--line)' : 'var(--ink)'} />
        <text x="23" y={y(v / 1000) + 5} textAnchor="end">{v}</text>
      </g>)}
      {data.z.map((z, i) => <g key={z} transform={`translate(${x(z)} 0)`}>
        <rect x="-4" width="8" y={Math.min(y(0), y(contributions[i]))} height={Math.abs(y(0) - y(contributions[i]))} fill={outerTube(i, data.z.length) ? '#a24421' : 'var(--blue)'} />
        <path d={`M-6 ${y(baseline.contributions[i])}h12`} stroke="var(--ink)" strokeWidth="2" />
      </g>)}
      <text x="32" y="15">Thousandths</text>
      <text x="180" y="207" textAnchor="middle">Across the rake, left to right</text>
    </svg>
    {([['Six outer tubes', outer, setOuter], ['Twelve inner tubes', inner, setInner]] as const).map(([name, shift, change]) => <label key={name} className="block">{name}: {shift > 0 ? '+' : ''}{shift} mm
      <input type="range" min="-2" max="2" step="0.5" value={shift} aria-valuetext={`${shift} millimetres`} onChange={e => change(+e.target.value)} />
    </label>)}
    <output className="block font-semibold">Outer mean {datum.toFixed(2)} mm · wake drag {drag.toFixed(5)}</output>
    <figcaption>Black ticks keep the original readings for comparison. The three tubes at each end set the reference for every bar, including their own. The bars include the unequal tube spacings. Add them and divide by 1,000 to get the wake coefficient.</figcaption>
  </figure>;
}
