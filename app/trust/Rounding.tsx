"use client";

import { useMemo, useRef, useState } from 'react';
import { usePlayback } from '../usePlayback';
import Playback from '../contracts/Playback';
import { evaluate } from './thirds';

const stages = ['Round the requested fraction', 'Multiply the stored input by three',
  'Decide whether to round the product', 'Add one', 'Halve the sum', 'Compare the answer'];
const blue = 'var(--blue)';
const copper = '#953911';

function gap(power: number) {
  return <>2<sup>−{power}</sup></>;
}

export default function Rounding() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 12, { poster: 1 });
  const [bits, setBits] = useState<3 | 53>(3);
  const [fused, setFused] = useState(false);
  const [stored, setStored] = useState(false);
  const data = useMemo(() => evaluate(bits, fused, stored), [bits, fused, stored]);
  const small = bits === 3;
  const half = small ? '1/32' : gap(55);
  const sum = small ? '1/16' : gap(54);
  const step = 5 * clock.progress;
  const i = Math.floor(step);
  const waypoints = [
    [24 + 252 * data.position, 36], [276, 36], [24 + 252 * data.midpoint, 121],
    [fused ? 150 : 24, 121], [data.sum ? 276 : 24, 206], [data.answer ? 276 : 24, 291],
  ];
  const [x, y] = waypoints[i];
  const [nx, ny] = waypoints[Math.min(i + 1, 5)];
  const t = step - i;
  const mx = x + (nx - x) * t;
  const my = y + (ny - y) * t;
  const target = data.target ? 276 : 24;
  const product = small ? '−15/16' : '−1 + 2⁻⁵⁴';
  const rows = [
    ['Requested −1/3', small ? '−6/16' : 'x − 2⁻⁵⁴', small ? '−5/16' : 'x'],
    [`Exact 3x = ${product}`, '−1', small ? '−7/8' : '−1 + 2⁻⁵³'],
    ['Add 1', '0', small ? '1/16' : '2⁻⁵⁴'],
    ['Halve', '0', small ? '1/32' : '2⁻⁵⁵'],
  ];
  const note = [
    'The right mark is nearer. Store it as x.',
    `The exact product lands at ${product}, halfway across a wider gap.`,
    fused ? 'Keep the midpoint. The fused operation rounds only after adding one.' : 'Break the tie towards the even last bit. The product rounds to −1.',
    fused ? 'Adding one leaves a small, exactly representable remainder.' : 'Adding one to −1 leaves zero.',
    'The division by two is exact.',
    data.error ? 'The blue answer missed the marked target.' : 'The blue answer landed on the marked target.',
  ];
  return <figure ref={figure} data-animation="rounding-target">
    <div className="flex flex-wrap gap-3">
      <label className="grid gap-1">Significant binary digits
        <select value={bits} onChange={event => setBits(event.target.value === '3' ? 3 : 53)}>
          <option value={3}>3 (toy arithmetic)</option>
          <option value={53}>53 (double precision)</option>
        </select>
      </label>
      <label className="grid gap-1">Multiply and add
        <select value={fused ? 'fused' : 'separate'} onChange={event => setFused(event.target.value === 'fused')}>
          <option value="separate">Round each step</option>
          <option value="fused">Fuse the two steps</option>
        </select>
      </label>
    </div>
    <fieldset className="mt-3 flex flex-wrap gap-x-5">
      <legend className="font-semibold">Mark the answer against</legend>
      <label className="py-2"><input type="radio" name="reference" checked={!stored} onChange={() => setStored(false)} /> Requested −1/3</label>
      <label className="py-2"><input type="radio" name="reference" checked={stored} onChange={() => setStored(true)} /> Stored x</label>
    </fieldset>
    <div className="text-center">Stored x = −{String(-data.numerator)} / {small ? '16' : '2⁵⁴'}</div>
    <div className="mx-auto max-w-[23rem]">
    <svg viewBox="0 0 300 327" className="w-full" fontSize="13" fill="currentColor" aria-hidden="true">
      <polyline points={[...waypoints.slice(0, i + 1), [mx, my]].map(point => point.join(',')).join(' ')}
        stroke={blue} strokeWidth="2" fill="none" strokeDasharray="4 3" />
      {rows.map(([label, left, right], j) => <g key={j} transform={`translate(0 ${36 + j * 85})`}>
        <path d="M24 0H276 M24 -7V7 M276 -7V7" stroke="var(--muted)" strokeWidth="1.25" />
        <g stroke="var(--wash)" strokeWidth="5" paintOrder="stroke">
          <text textAnchor="middle" x="150" y="-15" fontWeight="600">{label}</text>
          <text x="6" y="26">{left}</text><text x="294" textAnchor="end" y="26">{right}</text>
        </g>
      </g>)}
      {waypoints.slice(0, i + 1).map(([a, b], j) => <circle key={j} cx={a} cy={b} r="3.5" fill={blue} />)}
      <circle cx={target} cy="291" r="10" fill="none" stroke={copper} strokeWidth="2.5" />
      <circle cx={mx} cy={my} r="6" fill={blue} stroke="white" strokeWidth="1.5" />
    </svg>
    </div>
    <div aria-live={clock.playing ? 'off' : 'polite'}>
      <div className="min-h-[3em]">{note[i]}</div>
      <div className="flex flex-wrap justify-between gap-x-3 font-semibold">
        <span>Sum: {i < 4 ? '—' : data.sum ? sum : '0'}</span>
        <span style={{ color: copper }}>Error: {i < 5 ? '—' : data.error ? <>{data.error < 0 ? '−' : '+'}{half}</> : '0'}</span>
        <span>Answer: <strong className="text-(--blue)">{i < 5 ? '—' : data.answer ? half : '0'}</strong></span>
      </div>
    </div>
    <Playback clock={clock} stages={stages} label="Arithmetic step" />
    <figcaption>Follow the blue dot to the last line. The open ring marks the exact answer for your choice of input. Each row has its own scale: the first two show neighbouring machine numbers, the last two magnify the possible results. The dashed path joins operations, not intermediate machine values.</figcaption>
  </figure>;
}
