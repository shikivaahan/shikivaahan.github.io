"use client";

import { useState } from 'react';
import sections from './sections.json';
import { weights } from './weights';

const speeds = sections.rows[10].lines[0];
const anchors = [0, 10, 30];
const inputs = anchors.map(i => speeds[i]);
const samples = speeds.map(v => weights(inputs, v));
const limits = samples.map(row => row.reduce((s, w) => s + 2 * Math.abs(w), 0));
const x = (i: number) => 38 + i * 7.25;
const y = (value: number) => 109 - value * 8;
const band = [...limits.map((v, i) => `${x(i)},${y(v)}`), ...limits.map((v, i) => `${x(i)},${y(-v)}`).reverse()].join(' ');
const knots = (i: number) => 150 + 5 * i;
const signed = (v: number) => (v > 0 ? '+' : '') + v.toFixed(2);

export default function Leverage() {
  const [errors, setErrors] = useState([2, -2, 2]);
  const [target, setTarget] = useState(40);
  const curve = samples.map(row => row.reduce((s, w, i) => s + errors[i] * w, 0));
  return <figure>
    <strong>Power error at 10,000 ft (ft/s)</strong>
    <svg className="mx-auto block w-full max-w-lg" viewBox="0 0 350 244" role="img" aria-label={`The error envelope widens past 300 calibrated knots. At ${knots(target)} knots the selected errors give ${signed(curve[target])} feet per second.`}>
      <rect x={x(30)} width={x(40) - x(30)} y="18" height="182" fill="#a2442110" />
      <polygon points={band} fill="#bfd1f6" />
      {[-10, -5, 0, 5, 10].map(v => <g key={v}>
        <text x="30" y={y(v) + 5} textAnchor="end">{v}</text>
        <path d={`M38 ${y(v)}H328`} stroke={v ? 'var(--line)' : 'var(--ink)'} />
      </g>)}
      {[0, 10, 20, 30, 40].map(i => <text key={i} x={x(i)} y="218" textAnchor="middle">{knots(i)}</text>)}
      <text x="183" y="240" textAnchor="middle">Calibrated airspeed (kt)</text>
      <polyline points={curve.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke="var(--blue)" strokeWidth="2.5" />
      {anchors.map(i => <circle key={i} cx={x(i)} cy={y(curve[i])} r="4" fill="var(--ink)" />)}
      <path d={`M${x(target)} 18V200`} stroke="#a24421" strokeDasharray="4 3" />
      <circle cx={x(target)} cy={y(curve[target])} fill="white" stroke="#a24421" strokeWidth="2" r="6" />
    </svg>
    <label className="block mt-3">Inspect {knots(target)} KCAS
      <input type="range" min="0" max="40" value={target} aria-valuetext={`${knots(target)} calibrated knots`} onChange={e => setTarget(+e.target.value)} />
    </label>
    <div className="grid grid-cols-3 gap-2">
      {anchors.map((k, i) => <label key={k}>{knots(k)} KCAS
        <select className="my-1 block w-full" aria-label={`Input error at ${knots(k)} KCAS in ft/s`} value={errors[i]} onChange={e => setErrors(errors.map((v, j) => i === j ? +e.target.value : v))}>
          {[-2, 0, 2].map(v => <option key={v} value={v}>{v > 0 ? '+' : ''}{v} ft/s</option>)}
        </select>
        × {signed(samples[target][i])}
      </label>)}
    </div>
    <output className="mt-4 block font-semibold">Fit error {signed(curve[target])} ft/s · limit ±{limits[target].toFixed(2)} ft/s</output>
    <figcaption>Three black dots are the errors you give the fit. Blue follows their combined effect. The pale band covers all input errors up to ±2 ft/s, not a confidence interval. Beyond 300 KCAS the fit has no faster climb to anchor it. Weights use the model’s true airspeeds rounded to 0.01 kt.</figcaption>
  </figure>;
}
