"use client";

import { useState } from 'react';

const signed = (v: number) => (v > 0 ? '+' : '') + v.toFixed(2);

export default function Gradient() {
  const [mach, setMach] = useState(.5);
  const [direction, setDirection] = useState(-1);
  // Forces on the gas per p A |du/u|, positive downstream.
  const pressure = direction * (1 + .4 * mach ** 2);
  const momentum = direction * 1.4 * mach ** 2;
  const wall = direction * (mach ** 2 - 1);
  return <figure>
    <label className="flex flex-wrap gap-2 items-center">Suppose the air
      <select value={direction} onChange={e => setDirection(+e.target.value)}>
        <option value="-1">slows down</option><option value="1">speeds up</option>
      </select>
    </label>
    <label className="mt-3 block">Local Mach number: {mach.toFixed(2)}
      <input type="range" min="0.1" max="2" step="0.05" value={mach} onChange={e => setMach(+e.target.value)} />
    </label>
    <svg className="mx-auto block w-full max-w-md" viewBox="0 0 320 180" role="img" aria-label={`Required forward wall force coefficient ${signed(wall)}. Positive is downstream.`}>
      <path d="M160 0V157" stroke="var(--muted)" strokeDasharray="3 3" />
      {([['Pressure push', pressure], ['Net force needed', momentum], ['Wall must supply', wall]] as const).map(([name, value], i) => <g key={name} transform={`translate(0 ${i * 52})`}>
        <text x="4" y="18">{name}</text><text x="316" y="18" textAnchor="end">{signed(value)}</text>
        <rect x={160 + Math.min(0, value * 27)} y="28" width={Math.abs(value * 27)} height="12" fill={i === 2 ? '#a24421' : 'var(--blue)'} />
      </g>)}
      <text x="4" y="175">Backwards</text><text x="316" y="175" textAnchor="end">Forwards</text>
    </svg>
    <output className="block mt-4 font-semibold">{wall > 0 ? 'Impossible with friction. The wall would have to push the air along.' : wall < 0 ? 'Possible. The wall pushes back against the flow.' : 'No force left for friction at a finite speed gradient.'}</output>
    <figcaption>Local balance, not a second finite pipe. All three forces on the gas are divided by pressure × area × the magnitude of the fractional speed change. Subtract the first bar from the second to find the wall force. The air travels right in both cases.</figcaption>
  </figure>;
}
