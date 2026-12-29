"use client";

import { useRef, useState } from 'react';
import { usePlayback } from '../usePlayback';
import { derivativeTrace, snapshot } from './trace';
import Playback from './Playback';
import styles from './playback.module.css';

function show(v: number) {
  for (let q = 1; q <= 4096; q *= 2) {
    if (Number.isInteger(q * v)) return (String(q * v) + (q === 1 ? '' : '/' + q)).replace('-', '−');
  }
  return v.toFixed(4).replace('-', '−');
}

const stages = ['Load the coordinate', 'Form the numerator', 'Write it to d', 'Read z again',
  'Form the denominator', 'Divide', 'Write the quotient to d', 'Return to the caller'];

function Lane({ z, shared, step }: { z: number; shared: boolean; step: number }) {
  const trace = derivativeTrace(z, shared);
  const { coordinate, d, read } = snapshot(trace, z, shared, step);
  const { polynomial, numerator, denominator, result } = trace;
  const index = Math.floor(step);
  const phase = step - index;
  const color = shared && step >= 2 ? '#953911' : 'var(--blue)';
  const store = index === 2 || index === 6;
  const transfer = store || index === 0 || index === 3;
  const cell = store && !shared ? 243 : 147;
  const operand = store ? (index === 2 ? numerator : result) : coordinate;
  const t = store ? 1 - phase : phase;
  const approx = result === 3 * z ? '=' : '≈';
  const lines = [
    `P₁ = ${show(z)}`, `−2 × (${show(z)}) × (${show(polynomial)}) + 2 × (${show(z)})`,
    `Numerator = ${show(numerator)}`, `Numerator in d = ${show(numerator)}`,
    `1 − (${show(read ?? 0)})²`, `${show(numerator)} ÷ (${show(denominator)})`,
    `Quotient ${approx} ${show(result)}`, `Slope at entry = ${show(3 * z)}`,
  ];
  return <div>
    {shared ? 'One cell for z and d' : 'Separate cells'}
    <svg viewBox="0 0 294 183" aria-hidden="true" fill="currentColor" fontSize="15" textAnchor="middle">
      {[polynomial, coordinate, shared ? null : d].map((value, i) => {
        const x = 51 + 96 * i;
        const active = transfer && cell === x;
        const unused = shared && i === 2;
        return <g key={i} transform={`translate(${x} 0)`}>
          <text y="22" fontSize="13" fill="var(--muted)">{['P₂', shared ? 'z and d' : 'z', unused ? 'Unused' : 'd'][i]}</text>
          <rect x="-45" y="29" width="90" height="35" stroke={active ? color : 'var(--line)'}
            strokeWidth={active ? 2 : 1} strokeDasharray={unused ? '3 3' : undefined} fill={unused ? 'none' : 'white'} />
          <text y="52" fill={shared && i === 1 && step >= 3 ? color : 'currentColor'}>{value === null ? '—' : show(value)}</text>
        </g>;
      })}
      {transfer && <g>
        <path d={`M${cell} 65 L147 137`} stroke={color} strokeDasharray="3 3" fill="none" />
        <g transform={`translate(${cell + (147 - cell) * t} ${78 + 44 * t})`}>
          <rect x="-44" y="-13" width="88" height="26" rx="2" fill={color} />
          <text y="5" fill="white">{show(operand)}</text>
        </g>
      </g>}
      {!transfer && <g fill={color}>
        <text x="147" y="102" fontSize="20">{index === 7 ? `d ${approx} ${show(result)}` :
          index === 1 ? '−2zP₂ + 2P₁' : index === 4 ? '1 − z²' : 'd / (1 − z²)'}</text>
        <path d={`M${147 - phase * 96} 118h${192 * phase}`} stroke={color} strokeWidth="2" />
      </g>}
      <text x="147" y="155" fontSize="14">{lines[index]}</text>
      <text x="147" y="176" fontSize="14" fill={color}>{index === 7 ? (shared ? 'Outside the contract' : 'Permitted layout') :
        index >= 4 ? `Reloaded z = ${show(trace.reload)}` : `Entry z = ${show(z)}`}</text>
    </svg>
    <span className="sr-only">Coordinate cell {show(coordinate)}. Derivative cell {d === null ? 'empty' : show(d)}. {lines[index]}. {read !== null && `Reloaded ${show(read)}.`}</span>
  </div>;
}

export default function Trace() {
  const figure = useRef<HTMLElement>(null);
  const [z, setZ] = useState(.5);
  const clock = usePlayback(figure, 14, { poster: 3 / 7 });
  const step = clock.progress * 7;
  return <figure ref={figure} data-animation="derivative-reload">
    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
      <label>Entry z <select value={z} onChange={event => { clock.seek(clock.progress); setZ(+event.target.value); }}>
        {[-.5, -.25, 0, .25, .5].map(v => <option key={v} value={v}>{show(v)}</option>)}
      </select></label>
      <strong>{stages[Math.floor(step)]}</strong>
    </div>
    <div className={styles.lanes} aria-live={clock.playing ? 'off' : 'polite'}>
      <Lane z={z} shared={false} step={step} />
      <Lane z={z} shared step={step} />
    </div>
    <Playback clock={clock} stages={stages} label="Derivative execution" />
    <figcaption>Step once from the opening view to finish the second read, or play both assignments from the start. Each white space holds one double. The moving number is a copy on its way to or from memory. This is a model of the two assignments, grouping arithmetic operations, not a recording of LLVM instructions.</figcaption>
  </figure>;
}
